# Database schema

## User

`name`, normalized unique `email`, hashed `password` (never selected by default), `role` (`user` or `admin`), `selectedAwardCategories` (atomically limited to two), and timestamps.

## Award

`title`, unique `slug`, `description`, `eligibilityCriteria`, `category`, `year`, `image`, `nominationDeadline`, `status` (`draft`, `published`, `closed`), `createdBy`, and timestamps.

## Nomination

`nominationId` (unique human-readable ID), `nominationType`, `award`, `submittedBy`, nominee identity/contact fields, `nomineeAge`, derived `ageGroup`, optional social profile, `biography`, conditional `guardian`, `status` (`pending`, `accepted`, `rejected`), `adminRemarks`, and timestamps.

The compound unique index `{ award, submittedBy }` prevents duplicate submissions. The human-readable ID is also unique. Guardian requirements are enforced in the Mongoose validation layer and category limits are reserved with an atomic user update before creation.
