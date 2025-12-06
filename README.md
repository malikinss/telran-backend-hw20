# HW20 – MongoDB LookUp Queries

## 📝 Task Definition

### **Task 1**

Retrieve the **first 5 comments** from the `comments` collection, ensuring **no null fields**, and return:

-   Email of the commenter
-   Comment text
-   Title of the associated movie (via `movies` collection)
-   Password of the commenter (via `users` collection)

### **Task 2**

Re-implement **Query #2 from HW19** using **$lookup** instead of `$setWindowFields`.

The task:

> Get movies with **more than 3 languages** and **viewer ratings greater than the average Tomatoes viewer rating**.

Return:

-   Movie title
-   Year
-   All actors
-   Viewer rating

---

## 📝 Description

This homework focuses on using the **$lookup** operator to join data across multiple MongoDB collections (`comments`, `movies`, `users`) and also to perform global calculations (e.g., average viewer rating) without `$setWindowFields`.

You will build multi-collection queries and use embedded pipelines inside lookup stages.

---

## 🎯 Purpose

-   Practice joining data across collections using `$lookup`
-   Learn how to replace window functions with aggregation pipelines
-   Strengthen skills with `$unwind`, `$match`, `$project`, `$expr`
-   Understand cross-collection data modeling in MongoDB

---

## 🔍 How It Works

-   **Task 1** joins:

    -   `comments.movie_id` → `movies._id`
    -   `comments.email` → `users.email`

-   **Task 2** uses a sub-pipeline inside `$lookup` to compute the global average rating.
    Then compares each movie’s rating with that average.

---

## 📜 Queries Used

### **Task 1 – First 5 fully-joined comments**

```ts
let pipeline: object[] = [
	{
		$match: {
			email: { $ne: null },
			text: { $ne: null },
			movie_id: { $ne: null },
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
	{ $unwind: "$movie" },
	{
		$lookup: {
			from: "users",
			localField: "email",
			foreignField: "email",
			as: "user",
		},
	},
	{ $unwind: "$user" },
	{
		$project: {
			_id: 0,
			email: 1,
			comment: "$text",
			movieTitle: "$movie.title",
			password: "$user.password",
		},
	},
	{ $limit: 5 },
];
```

---

### **Task 2 – HW19 Query #2 implemented using $lookup**

```ts
pipeline = [
	{
		$match: {
			"languages.3": { $exists: true },
			"tomatoes.viewer.rating": { $type: "number" },
		},
	},
	{
		$lookup: {
			from: "movies",
			pipeline: [
				{
					$match: {
						"tomatoes.viewer.rating": { $type: "number" },
					},
				},
				{
					$group: {
						_id: null,
						avgRating: { $avg: "$tomatoes.viewer.rating" },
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
					{ $first: "$avgRes.avgRating" },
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
```

---

## 📦 Usage

1. Go to **MongoDB Atlas → Collections → Aggregations**.
2. Select the `sample_mflix` database.
3. Choose the dataset (`comments` or `movies`).
4. Paste the pipeline into the Aggregation Pipeline builder.
5. Run to view results.

---

## 📊 Project Status

✅ Completed

---

## 📄 License

MIT License

---

## 🧮 Conclusion

This assignment demonstrates how `$lookup` can be used both for traditional joins across collections and for global calculations (like average rating).
You now have experience replacing window functions with lookup-based aggregation pipelines—an essential MongoDB skill for systems that don't support `$setWindowFields`.
