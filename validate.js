import ApiError from "../utils/ApiError.js";

/**
 * Generic request validator driven by a Zod schema.
 * Usage: validate(schema) where schema validates { body, params, query }.
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const errors = result.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`
    );
    throw ApiError.badRequest("Validation failed", errors);
  }

  // Use the parsed (and coerced/defaulted) values going forward.
  req.body = result.data.body ?? req.body;
  req.query = result.data.query ?? req.query;
  req.params = result.data.params ?? req.params;
  next();
};

export default validate;
