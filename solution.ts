let pipeline: object[];

/**
 * Getting first 5 comments from collection “comments” with the following fields (No null fields are allowed)
 *
 * - Email of commenter
 * - Comment text
 * - Title of the movie (consider collection “movies”)
 * - Password of the commenter (consider collection “users”)
 */
pipeline = [
	{
		$match: {
			email: {
				$ne: null,
			},
			text: {
				$ne: null,
			},
			movie_id: {
				$ne: null,
			},
		},
	},
	{
		$lookup: {
			from: "movies",
			localField: "movie_id",
			foreignField: "_id",
			as: "movie",
		},
	},
	{
		$unwind: "$movie",
	},
	{
		$lookup: {
			from: "users",
			localField: "email",
			foreignField: "email",
			as: "user",
		},
	},
	{
		$unwind: "$user",
	},
	{
		$project: {
			_id: 0,
			email: 1,
			comment: "$text",
			movieTitle: "$movie.title",
			password: "$user.password",
		},
	},
	{
		$limit: 5,
	},
];

/**
 * Solution of the query #2 from HW #19 based on lookup instead of $setWindowFields
 * Getting movies with more than 3 languages and tomatoes viewer ratings greater than average tomatoes viewer rating over all movies (Consider aggregation stage $setWindowFields)
 * - Movie title
 * - Year
 * - All actors
 * - Viewer rating
 */
pipeline = [
	{
		$match: {
			"languages.3": {
				$exists: true,
			},
			"tomatoes.viewer.rating": {
				$type: "number",
			},
		},
	},
	{
		$lookup: {
			from: "movies",
			pipeline: [
				{
					$match: {
						"tomatoes.viewer.rating": {
							$type: "number",
						},
					},
				},
				{
					$group: {
						_id: null,
						avgRating: {
							$avg: "$tomatoes.viewer.rating",
						},
					},
				},
			],
			as: "avgRes",
		},
	},
	{
		$match: {
			$expr: {
				$gt: [
					"$tomatoes.viewer.rating",
					{
						$first: "$avgRes.avgRating",
					},
				],
			},
		},
	},
	{
		$project: {
			_id: 0,
			title: 1,
			year: 1,
			cast: 1,
			viewerRating: "$tomatoes.viewer.rating",
		},
	},
];
