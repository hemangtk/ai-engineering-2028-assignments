import InterviewProfile from "../models/InterviewProfile.js";
import AnswerReview from "../models/AnswerReview.js";
import PracticeSet from "../models/PracticeSet.js";
import { HttpError } from "../utils/errors.js";
import { requireObjectId, validateProfile } from "../utils/validation.js";

export async function createProfile(req, res) {
  const profile = await InterviewProfile.create(validateProfile(req.body));
  res.status(201).json(profile);
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }).lean());
}

export async function findProfileOr404(id) {
  const profile = await InterviewProfile.findById(requireObjectId(id, "profile ID")).lean();
  if (!profile) throw new HttpError(404, "Interview profile not found");
  return profile;
}

export async function listReviews(req, res) {
  const profile = await findProfileOr404(req.params.id);
  res.json(await AnswerReview.find({ profileId: profile._id }).sort({ createdAt: -1 }).lean());
}

// Extra (not in the brief): lets the Practice page show saved sets after refresh.
export async function listPracticeSets(req, res) {
  const profile = await findProfileOr404(req.params.id);
  res.json(await PracticeSet.find({ profileId: profile._id }).sort({ createdAt: -1 }).lean());
}
