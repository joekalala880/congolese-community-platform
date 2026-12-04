// One-time script: makes the files that were uploaded before December 2026
// private on Cloudinary, and updates their addresses in MongoDB.
//
//   node scripts/make-uploads-private.js           (only shows what it would do)
//   node scripts/make-uploads-private.js --apply   (really does it)
//
// Needs MONGO_URI and the CLOUDINARY_* values in backend/.env.

require("dotenv").config();
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");
const HousingRequest = require("../models/HousingRequest");
const FoodRequest = require("../models/FoodRequest");
const HealthcareRequest = require("../models/HealthcareRequest");
const ImmigrationRequest = require("../models/ImmigrationRequest");

const FOLDER = "congolese-community-uploads/";
const APPLY = process.argv.includes("--apply");

const listPublicFiles = async (resourceType) => {
  const files = [];
  let cursor;
  do {
    const page = await cloudinary.api.resources({
      resource_type: resourceType,
      type: "upload",
      prefix: FOLDER,
      max_results: 500,
      next_cursor: cursor
    });
    files.push(...page.resources);
    cursor = page.next_cursor;
  } while (cursor);
  return files;
};

const main = async () => {
  console.log(APPLY ? "APPLY mode: changing files" : "Preview only (add --apply to change things)");

  let moved = 0;
  for (const resourceType of ["image", "raw"]) {
    const files = await listPublicFiles(resourceType);
    console.log(`${files.length} public ${resourceType} files in ${FOLDER}`);
    for (const file of files) {
      if (APPLY) {
        await cloudinary.uploader.rename(file.public_id, file.public_id, {
          resource_type: resourceType,
          type: "upload",
          to_type: "authenticated",
          invalidate: true
        });
      }
      moved++;
    }
  }
  console.log(`${APPLY ? "Made private" : "Would make private"}: ${moved} files`);

  await mongoose.connect(process.env.MONGO_URI);
  let updated = 0;
  for (const Model of [HousingRequest, FoodRequest, HealthcareRequest, ImmigrationRequest]) {
    const docs = await Model.find({ fileUrl: { $regex: "/(image|raw)/upload/" } });
    for (const doc of docs) {
      if (!doc.fileUrl.includes(FOLDER)) continue;
      const newUrl = doc.fileUrl.replace(/\/(image|raw)\/upload\//, "/$1/authenticated/");
      if (APPLY) {
        await Model.updateOne({ _id: doc._id }, { $set: { fileUrl: newUrl } });
      }
      updated++;
    }
  }
  console.log(`${APPLY ? "Updated" : "Would update"}: ${updated} request records`);
  await mongoose.disconnect();
};

main().catch((error) => {
  console.error("Failed:", error.message);
  process.exit(1);
});
