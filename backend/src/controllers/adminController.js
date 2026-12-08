import User from "../models/user.model.js";
import Award from "../models/award.model.js";
import Nomination from "../models/nomination.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

export const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalAwards,
    publishedAwards,
    draftAwards,
    totalNominations,
    pendingNominations,
    approvedNominations,
    rejectedNominations,
  ] = await Promise.all([
    User.countDocuments(),
    Award.countDocuments(),
    Award.countDocuments({ status: "published" }),
    Award.countDocuments({ status: "draft" }),
    Nomination.countDocuments(),
    Nomination.countDocuments({ status: "pending" }),
    Nomination.countDocuments({ status: "approved" }),
    Nomination.countDocuments({ status: "rejected" }),
  ]);

  res.status(200).json({
    success: true,
    dashboard: {
      totalUsers,
      totalAwards,
      publishedAwards,
      draftAwards,
      totalNominations,
      pendingNominations,
      approvedNominations,
      rejectedNominations,
    },
  });
});

export const getAllNominations = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};

  if (["pending", "approved", "rejected"].includes(req.query.status)) {
    filter.status = req.query.status;
  } else if (req.query.status) {
    return res.status(400).json({ success: false, message: "Invalid nomination status" });
  }
  if (req.query.award) {
    if (!mongoose.isValidObjectId(req.query.award)) return res.status(400).json({ success: false, message: "Invalid award ID" });
    filter.award = req.query.award;
  }
  if (req.query.search) {
    const escaped = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ nomineeName: { $regex: escaped, $options: "i" } }, { nomineeEmail: { $regex: escaped, $options: "i" } }, { organization: { $regex: escaped, $options: "i" } }];
  }
  const sortFields = new Set(["createdAt", "updatedAt", "nomineeName", "status"]);
  const sortBy = sortFields.has(req.query.sortBy) ? req.query.sortBy : "createdAt";
  const sort = { [sortBy]: req.query.order === "asc" ? 1 : -1 };

  const [nominations, total] = await Promise.all([
    Nomination.find(filter)
      .populate("award", "title category year")
      .populate("submittedBy", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit),

    Nomination.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    nominations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getNominationByIdAdmin = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid nomination ID" });
  const nomination = await Nomination.findById(req.params.id)
    .populate("award", "title category year status")
    .populate("submittedBy", "name email");
  if (!nomination) return res.status(404).json({ success: false, message: "Nomination not found" });
  return res.status(200).json({ success: true, nomination });
});

export const updateNominationStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid nomination ID" });
  const { status } = req.body;

  if (!["pending", "approved", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid nomination status",
    });
  }

  const nomination = await Nomination.findByIdAndUpdate(
    req.params.id,
    { status },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!nomination) {
    return res.status(404).json({
      success: false,
      message: "Nomination not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Nomination status updated",
    nomination: await nomination.populate("award", "title category year").then((value) => value.populate("submittedBy", "name email")),
  });
});
