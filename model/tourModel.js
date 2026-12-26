const mongoose = require("mongoose");
const slugify = require("slugify");
const User = require("./userModel");
const tourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      requried: [true, "Tour must have a name"],
      unique: true,
      trim: true,
      maxLength: [40, "A Name must be lower than 40 Characters"],
      minLength: [10, "A Name must be bigger than 10 Characters"],
    },

    slug: String,

    duration: {
      type: Number,
      required: [true, "A tour Must Have a durations"],
    },

    maxGroupSize: {
      type: Number,
      requried: [true, "A tour must have a groupSize"],
    },

    difficulty: {
      type: String,
      requried: [true, "A Tour must have a difficulty"],
      enum: {
        values: ["easy", "medium", "difficult"],
        message: "A Difficulty must me easy medium or hard",
      },
    },

    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, "Please choose a rate value from 1 to 5"],
      max: [5, "rating value can't be more than 5"],
      set: (curValue) => Math.round(curValue * 10) / 10, // will run each time there is a new valude on this field
    },

    ratingsQuantity: {
      type: Number,
      default: 0,
    },

    price: {
      type: Number,
      requried: [true, "a tour must have a price"],
    },

    priceDiscount: {
      type: Number,
      validate: {
        validator: function (val) {
          return val < this.price;
        },
        message: "A price Discount must be lower than the main price",
      },
    },

    summary: {
      type: String,
      trim: true,
      required: [true, "A tour must have a description"],
    },

    description: {
      type: String,
      trime: true,
    },
    imageCover: {
      type: String,
      required: [true, "A tour must have a cover image"],
    },

    images: [String],

    createdAt: {
      type: Date,
      default: Date.now,
    },

    startDates: [Date],

    startLocation: {
      //GeoJSON
      type: {
        type: String,
        default: "Point",
        enum: ["Point"],
      },
      coordinates: [Number], // we expect array of numbers
      address: String,
      description: String,
    },
    //Embeded Locations
    locations: [
      {
        type: {
          type: String,
          default: "Point",
          enum: ["Point"],
        },
        coordinates: [Number],
        address: String,
        description: String,
        day: Number,
      },
    ],
    guides: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "User",
      },
    ],
    // Expect to accept array of id's of tourGuides
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

tourSchema.index({ startLocation: "2dsphere" });
tourSchema.index({ price: 1, ratingsAverage: -1 }); // 1 asend -1 desc
tourSchema.index({ slug: 1 });

//virtual populate
tourSchema.virtual("reviews", {
  ref: "Review",
  foreignField: "tour", // where is the id of the tour refred in review model
  localField: "_id",
});

tourSchema.virtual("durationWeek").get(function () {
  if (this.duration == null) return undefined; // مش هتظهر في الـ JSON
  return this.duration / 7;
});

//Document MiddleWare
tourSchema.pre(/^find/, function () {
  this.populate({
    path: "guides",
    select: "-__v -passwordChangedAt",
  });
});

tourSchema.pre("save", async function () {
  this.slug = slugify(this.name, { lower: true });
});

tourSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();
  if (update.name) {
    update.slug = slugify(update.name, { lower: true });
  }
});

const Tour = mongoose.model("Tour", tourSchema);

module.exports = Tour;
