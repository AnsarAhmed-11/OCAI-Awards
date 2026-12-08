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
    Nomination.countDocuments({ status: "accepted" }),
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

  if (["pending", "accepted", "rejected"].includes(req.query.status)) {
    filter.status = req.query.status;
  } else if (req.query.status) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid nomination status" });
  }
  if (req.query.award) {
    if (!mongoose.isValidObjectId(req.query.award))
      return res
        .status(400)
        .json({ success: false, message: "Invalid award ID" });
    filter.award = req.query.award;
  }
  if (req.query.search) {
    const escaped = String(req.query.search)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { nomineeName: { $regex: escaped, $options: "i" } },
      { nomineeEmail: { $regex: escaped, $options: "i" } },
      { organization: { $regex: escaped, $options: "i" } },
    ];
  }
  const sortFields = new Set([
    "createdAt",
    "updatedAt",
    "nomineeName",
    "status",
  ]);
  const sortBy = sortFields.has(req.query.sortBy)
    ? req.query.sortBy
    : "createdAt";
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
  if (!mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid nomination ID" });
  const nomination = await Nomination.findById(req.params.id)
    .populate("award", "title category year status")
    .populate("submittedBy", "name email");
  if (!nomination)
    return res
      .status(404)
      .json({ success: false, message: "Nomination not found" });
  return res.status(200).json({ success: true, nomination });
});

export const updateNominationStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid nomination ID" });
  const { status, adminRemarks } = req.body;

  if (
    !["pending", "accepted", "rejected"].includes(status) ||
    (status !== "pending" && !String(adminRemarks || "").trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid status and decision remarks are required",
    });
  }

  const nomination = await Nomination.findByIdAndUpdate(
    req.params.id,
    { status, adminRemarks: String(adminRemarks || "").trim() },
    {
      new: true,
      runValidators: true,
    },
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
    nomination: await nomination
      .populate("award", "title category year")
      .then((value) => value.populate("submittedBy", "name email")),
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const search = String(req.query.search || "").trim();
  const filter = { role: "user" };
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } },
    ];
  }
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  res.json({
    success: true,
    users,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});
export const getUserById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ success: false, message: "Invalid user ID" });
  const user = await User.findOne({ _id: req.params.id, role: "user" })
    .select("name email role createdAt")
    .lean();
  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });
  const nominations = await Nomination.find({ submittedBy: user._id })
    .populate("award", "title category year")
    .select("nominationId nomineeName status adminRemarks createdAt award")
    .sort({ createdAt: -1 });
  res.json({ success: true, user: { ...user, nominations } });
});
