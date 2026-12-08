import Nomination from "../models/nomination.model.js";
import Award from "../models/award.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

export const createNomination = asyncHandler(async (req, res) => {
  const {
    award,
    nomineeName,
    nomineeEmail,
    organization,
    reason,
  } = req.body;

  if (!award || !nomineeName || !nomineeEmail || !reason) {
    return res.status(400).json({
      success: false,
      message: "Required fields are missing",
    });
  }
  if ([nomineeName, nomineeEmail, reason].some((value) => typeof value !== "string") || (organization !== undefined && typeof organization !== "string") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nomineeEmail.trim())) {
    return res.status(400).json({ success: false, message: "Invalid nominee details" });
  }

  if (!mongoose.isValidObjectId(award)) {
    return res.status(400).json({
      success: false,
      message: "Invalid award ID",
    });
  }

  const selectedAward = await Award.findOne({
    _id: award,
    status: "published",
  });

  if (!selectedAward) {
    return res.status(404).json({
      success: false,
      message: "Published award not found",
    });
  }

  if (
    selectedAward.nominationDeadline &&
    new Date() > selectedAward.nominationDeadline
  ) {
    return res.status(400).json({
      success: false,
      message: "Nomination deadline has passed",
    });
  }

  // Check for an existing nomination
  const existingNomination = await Nomination.findOne({
    award,
    submittedBy: req.user._id,
  });

  if (existingNomination) {
    return res.status(409).json({
      success: false,
      message: "You have already nominated for this award",
    });
  }

  try {
    const nomination = await Nomination.create({
      award,
      nomineeName,
      nomineeEmail,
      organization,
      reason,
      submittedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Nomination submitted successfully",
      nomination,
    });
  } catch (error) {
    // Handles simultaneous duplicate requests
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already nominated for this award",
      });
    }

    throw error;
  }
});


export const getMyNominations = asyncHandler(async (req, res) => {
  const nominations = await Nomination.find({
    submittedBy: req.user._id,
  })
    .populate("award", "title category year")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: nominations.length,
    nominations,
  });
});

export const getNominationById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid nomination ID" });
  const nomination = await Nomination.findOne({
    _id: req.params.id,
    submittedBy: req.user._id,
  }).populate("award", "title category year");

  if (!nomination) {
    return res.status(404).json({
      success: false,
      message: "Nomination not found",
    });
  }

  res.status(200).json({
    success: true,
    nomination,
  });
});
