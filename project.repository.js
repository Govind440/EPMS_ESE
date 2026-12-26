import Project from "./project.model.js";

const POPULATE_FIELDS = [
  { path: "pointOfContact", select: "name email" },
  { path: "projectManager", select: "name email" },
  { path: "teamMembers", select: "name email" },
  { path: "milestones.sprints.assignedTo", select: "name email" },
  { path: "milestones.sprints.tasks.assignedTo", select: "name email" },
];

// Every read query must exclude soft-deleted projects.
const NOT_DELETED = { isDeleted: { $ne: true } };

// Whitelist of fields that may be used to sort project listings.
// Keeping this explicit prevents arbitrary/unsafe sort keys from
// reaching the query (e.g. sorting by a field that doesn't exist,
// or accidentally sorting by an internal field).
const SORTABLE_FIELDS = new Set([
  "createdAt",
  "projectName",
  "progress",
  "startDate",
  "endDate",
]);

function buildSort(sortBy, sortOrder) {
  const field = SORTABLE_FIELDS.has(sortBy) ? sortBy : "createdAt";
  const order = sortOrder === "asc" ? 1 : -1;
  return { [field]: order };
}

function buildListFilter({ stage, status, priority, search } = {}) {
  const filter = { ...NOT_DELETED };

  if (stage && stage !== "All") {
    filter.stage = stage;
  }

  if (status && status !== "All") {
    filter.status = status;
  }

  if (priority && priority !== "All") {
    filter.priority = priority;
  }

  if (search) {
    filter.$or = [
      { projectName: { $regex: search, $options: "i" } },
      { projectCode: { $regex: search, $options: "i" } },
    ];
  }

  return filter;
}

const projectRepository = {
  create: (data) => Project.create(data),

  findById: (id) =>
    Project.findOne({ _id: id, ...NOT_DELETED }).populate(POPULATE_FIELDS),

  // Returns the raw (unpopulated) mongoose document so nested
  // milestone/sprint/task subdocuments can be mutated with
  // `.id(...)`/`.push(...)` and persisted with `.save()`.
  findRawById: (id) => Project.findOne({ _id: id, ...NOT_DELETED }),

  countDocuments: () => Project.countDocuments(NOT_DELETED),

  findAll: ({
    stage,
    status,
    priority,
    search,
    sortBy,
    sortOrder,
    page = 1,
    limit = 20,
  } = {}) => {
    const filter = buildListFilter({ stage, status, priority, search });
    const sort = buildSort(sortBy, sortOrder);
    const skip = (page - 1) * limit;

    return Promise.all([
      Project.find(filter)
        .populate(POPULATE_FIELDS)
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);
  },

  findByMember: (
    userId,
    { stage, status, priority, search, sortBy, sortOrder, page = 1, limit = 20 } = {}
  ) => {
    const filter = {
      ...buildListFilter({ stage, status, priority, search }),
      $and: [
        {
          $or: [
            { teamMembers: userId },
            { projectManager: userId },
            { pointOfContact: userId },
          ],
        },
      ],
    };

    const sort = buildSort(sortBy, sortOrder);
    const skip = (page - 1) * limit;

    return Promise.all([
      Project.find(filter)
        .populate(POPULATE_FIELDS)
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);
  },

  updateById: (id, data) =>
    Project.findOneAndUpdate({ _id: id, ...NOT_DELETED }, data, {
      new: true,
      runValidators: true,
    }).populate(POPULATE_FIELDS),

  // Hard delete retained for completeness, but soft delete is what the
  // application actually uses. Not called anywhere in current flows.
  deleteById: (id) => Project.findByIdAndDelete(id),

  // Soft delete: mark the record as deleted instead of removing it.
  // The project disappears from listings/lookups but the row survives
  // in the database for audit/history purposes.
  softDeleteById: (id) =>
    Project.findOneAndUpdate(
      { _id: id, ...NOT_DELETED },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    ),

  countByStage: async () => {
    const results = await Project.aggregate([
      { $match: NOT_DELETED },
      { $group: { _id: "$stage", count: { $sum: 1 } } },
    ]);

    return results.reduce((acc, r) => {
      acc[r._id] = r.count;
      return acc;
    }, {});
  },
};

export default projectRepository;
