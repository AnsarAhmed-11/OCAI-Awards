import Award from "../models/award.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

const validStatuses = ["draft", "published", "closed"];
const sortFields = new Set(["createdAt", "year", "title"]);

const validateId = (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ success: false, message: "Invalid award ID" });
    return false;
  }
  return true;
};

export const getAwards = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const sortBy = sortFields.has(req.query.sortBy)
    ? req.query.sortBy
    : "createdAt";
  const order = req.query.order === "asc" ? 1 : -1;
  const filter = { status: "published" };
  if (req.query.category) filter.category = String(req.query.category).trim();
  if (req.query.year && /^\d{4}$/.test(req.query.year))
    filter.year = Number(req.query.year);
  if (req.query.search) {
    const escaped = String(req.query.search)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
    ];
  }
  const [awards, total] = await Promise.all([
    Award.find(filter)
      .sort({ [sortBy]: order })
      .skip((page - 1) * limit)
      .limit(limit),
    Award.countDocuments(filter),
  ]);
  return res.status(200).json({
    success: true,
    count: awards.length,
    awards,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});

export const getAwardById = asyncHandler(async (req, res) => {
  if (!validateId(req.params.id, res)) return;
  const award = await Award.findOne({
    _id: req.params.id,
    status: "published",
  });

  if (!award) {
    return res.status(404).json({
      success: false,
      message: "Award not found",
    });
  }

  res.status(200).json({
    success: true,
    award,
  });
});

export const getAllAwards = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10)); const filter = {};
  if (["draft", "published", "closed"].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.search) filter.$or = [{ title: { $regex: String(req.query.search).trim(), $options: "i" } }, { category: { $regex: String(req.query.search).trim(), $options: "i" } }];
  const [awards, total] = await Promise.all([Award.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Award.countDocuments(filter)]);
  res.json({ success: true, awards, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
});
export const getAwardByIdAdmin = asyncHandler(async (req, res) => { if (!validateId(req.params.id, res)) return; const award = await Award.findById(req.params.id); if (!award) return res.status(404).json({ success: false, message: "Award not found" }); res.json({ success: true, award }); });

export const createAward = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    year,
    image,
    slug,
    nominationDeadline,
  } = req.body;

  if (
    ![title, description, category, year, slug].every(
      (v) => v !== undefined && String(v).trim() !== "",
    ) ||
    !Number.isInteger(Number(year))
  ) {
    return res.status(400).json({
      success: false,
      message: "Required fields are missing",
    });
  }

  const award = await Award.create({
    title: String(title).trim(),
    description: String(description).trim(),
    category: String(category).trim(),
    year: Number(year),
    image: typeof image === "string" ? image.trim() : "",
    slug: String(slug).trim().toLowerCase(),
    nominationDeadline: nominationDeadline || null,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Award created successfully",
    award,
  });
});

export const updateAward = asyncHandler(async (req, res) => {
  if (!validateId(req.params.id, res)) return;
  const allowed = [
    "title",
    "description",
    "eligibilityCriteria",
    "category",
    "year",
    "image",
    "slug",
    "nominationDeadline",
    "status",
  ];
  const updates = Object.fromEntries(
    Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)),
  );
  if (
    Object.keys(updates).length === 0 ||
    Object.keys(req.body || {}).some((key) => !allowed.includes(key))
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid or empty award fields" });
  }
  if (updates.status && !validStatuses.includes(updates.status))
    return res
      .status(400)
      .json({ success: false, message: "Invalid award status" });
  if (updates.year !== undefined && !Number.isInteger(Number(updates.year)))
    return res
      .status(400)
      .json({ success: false, message: "Year must be an integer" });
  if (
    updates.nominationDeadline !== undefined &&
    updates.nominationDeadline !== null &&
    Number.isNaN(Date.parse(updates.nominationDeadline))
  )
    return res
      .status(400)
      .json({ success: false, message: "Invalid nomination deadline" });
  if (updates.slug !== undefined)
    updates.slug = String(updates.slug).trim().toLowerCase();
  for (const key of ["title", "description", "category", "image"])
    if (updates[key] !== undefined) updates[key] = String(updates[key]).trim();
  if (updates.year !== undefined) updates.year = Number(updates.year);
  const award = await Award.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!award) {
    return res.status(404).json({
      success: false,
      message: "Award not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Award updated successfully",
    award,
  });
});

export const deleteAward = asyncHandler(async (req, res) => {
  if (!validateId(req.params.id, res)) return;
  const award = await Award.findByIdAndDelete(req.params.id);

  if (!award) {
    return res.status(404).json({
      success: false,
      message: "Award not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Award deleted successfully",
  });
});
