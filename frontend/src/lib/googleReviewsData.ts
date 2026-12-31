export interface GoogleReview {
  authorName: string;
  rating: number;
  text: string;
  relativeTime: string;
}

export interface GoogleReviewsData {
  rating: number;
  userRatingCount: number;
  placeUrl: string;
  reviews: GoogleReview[];
}

/** Static snapshot of the live Google review data, shown immediately and
 * kept if the backend's cached /api/reviews fetch is ever unreachable. */
export const FALLBACK_REVIEWS: GoogleReviewsData = {
  rating: 4.9,
  userRatingCount: 183,
  placeUrl: "https://maps.google.com/?cid=13142706650265635235",
  reviews: [
    {
      authorName: "Udit Srivastava",
      rating: 5,
      text: "Right from the start the overall approach has been very professional and reliable. The execution was very coordinated, including timely delivery and professional installers who executed the job. Highly recommended if you're planning interiors at your home, including kitchen work.",
      relativeTime: "3 months ago",
    },
    {
      authorName: "Aradhana Dwivedi",
      rating: 5,
      text: "I recently got the complete woodwork and modular kitchen done by Ishaan Kitchen, and I am genuinely happy with the outcome. From design planning to the final finishing, their team was professional, patient, and attentive to every detail. Delivered on time and handled everything smoothly.",
      relativeTime: "2 weeks ago",
    },
    {
      authorName: "Sanjiv Sanghi",
      rating: 5,
      text: "I had the modular work done for my new flat in Godrej Air, Gurgaon. The quality of work done is excellent and I am extremely satisfied. Thanks a lot for executing the work with perfection.",
      relativeTime: "4 months ago",
    },
    {
      authorName: "Roli Kuamari",
      rating: 5,
      text: "We found Gupta ji to be a very gentle, humble and honest person. We visited their factory to see the material before giving the order and were satisfied with the material and machines. We received our kitchen and wardrobes completed on time and are very satisfied with the quality.",
      relativeTime: "5 months ago",
    },
    {
      authorName: "Shyam Kishor",
      rating: 5,
      text: "We renovated our modular kitchen in Noida with Ishaan Kitchen. We are very satisfied with the quality of material used. We got our kitchen delivered on time in 25 days as committed — an honest and professional vendor that doesn't compromise on quality.",
      relativeTime: "3 weeks ago",
    },
  ],
};
