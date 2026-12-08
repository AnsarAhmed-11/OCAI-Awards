import Nomination from "../models/nomination.model.js";
import Award from "../models/award.model.js";
import User from "../models/user.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const makeNominationId = () =>
  `OCAI-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const ageGroup = (age) => (age < 13 ? "child" : age < 18 ? "teen" : "adult");

export const createNomination = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const nomineeAge = Number(body.nomineeAge);
  const biography = String(body.biography ?? body.reason ?? "").trim();
  const nomineeEmail = String(body.nomineeEmail ?? body.email ?? "")
    .trim()
    .toLowerCase();
  const nominationType =
    body.nominationType ||
    (body.nomineeName?.trim() === req.user.name?.trim() ? "self" : "someone");
  if (
    ![
      body.award,
      body.nomineeName,
      nomineeEmail,
      body.mobileNumber,
      biography,
    ].every(Boolean) ||
    !Number.isInteger(nomineeAge) ||
    !emailPattern.test(nomineeEmail)
  )
    return res.status(400).json({
      success: false,
      message: "Award, nominee details, age, mobile and biography are required",
    });
  if (!mongoose.isValidObjectId(body.award))
    return res
      .status(400)
      .json({ success: false, message: "Invalid award ID" });
  if (
    !["self", "someone"].includes(nominationType) ||
    nomineeAge < 1 ||
    nomineeAge > 120
  )
    return res
      .status(400)
      .json({ success: false, message: "Invalid nomination type or age" });
  if (
    body.socialMediaUrl &&
    !/^https?:\/\/(www\.)?([\w-]+\.)+[\w-]+(\/[^\s]*)?$/i.test(
      body.socialMediaUrl,
    )
  )
    return res
      .status(400)
      .json({ success: false, message: "Invalid social media URL" });
  const selectedAward = await Award.findOne({
    _id: body.award,
    status: "published",
  });
  if (!selectedAward)
    return res
      .status(404)
      .json({ success: false, message: "Published award not found" });
  if (
    selectedAward.nominationDeadline &&
    new Date() > selectedAward.nominationDeadline
  )
    return res
      .status(400)
      .json({ success: false, message: "Nomination deadline has passed" });
  const category = selectedAward.category.trim();
  const reserved = await User.findOneAndUpdate(
    {
      _id: req.user._id,
      $or: [
        { selectedAwardCategories: category },
        {
          $expr: {
            $lt: [{ $size: { $ifNull: ["$selectedAwardCategories", []] } }, 2],
          },
        },
      ],
    },
    { $addToSet: { selectedAwardCategories: category } },
    { new: true },
  );
  if (!reserved)
    return res.status(409).json({
      success: false,
      message: "You may nominate in a maximum of two award categories",
    });
  const guardian = body.guardian || {
    name: body.guardianName,
    relationship: body.guardianRelationship,
    mobileNumber: body.guardianMobileNumber,
    email: body.guardianEmail,
  };
  try {
    const nomination = await Nomination.create({
      nominationId: makeNominationId(),
      nominationType,
      award: body.award,
      submittedBy: req.user._id,
      nomineeName: String(body.nomineeName).trim(),
      nomineeEmail,
      nomineeAge,
      ageGroup: ageGroup(nomineeAge),
      mobileNumber: String(body.mobileNumber).trim(),
      socialMediaUrl: body.socialMediaUrl || "",
      biography,
      reason: biography,
      guardian,
    });
    return res.status(201).json({
      success: true,
      message: "Nomination submitted successfully",
      nomination,
    });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({
        success: false,
        message: "You have already nominated for this award",
      });
    throw error;
  }
});

export const getMyNominations = asyncHandler(async (req, res) => {
  const nominations = await Nomination.find({ submittedBy: req.user._id })
    .populate("award", "title category year")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: nominations.length, nominations });
});
export const getNominationById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ success: false, message: "Invalid nomination ID" });
  const nomination = await Nomination.findOne({
    _id: req.params.id,
    submittedBy: req.user._id,
  }).populate("award", "title category year");
  if (!nomination)
    return res
      .status(404)
      .json({ success: false, message: "Nomination not found" });
  res.json({ success: true, nomination });
});
