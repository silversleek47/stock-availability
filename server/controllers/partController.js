import Movement from "../models/Movement.js";
import Part from "../models/Part.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Leaves out quantity on purpose: stock changes only through movements.
const readFields = ({ partNumber, name, category, location, reorderLevel } = {}) => ({ partNumber, name, category, location, reorderLevel });

const STOCK_FILTERS = {
  low: { $expr: { $and: [{ $gt: ["$quantity", 0] }, { $lte: ["$quantity", "$reorderLevel"] }] } },
  out: { quantity: 0 },
};

export async function getParts(req, res) {
  const { search, category, stock } = req.query;
  const filter = { ...(Object.hasOwn(STOCK_FILTERS, stock ?? "") ? STOCK_FILTERS[stock] : {}) };
  if (search) {
    const pattern = new RegExp(escapeRegex(String(search).replaceAll("\0", "").trim()), "i");
    filter.$or = [{ name: pattern }, { partNumber: pattern }, { category: pattern }];
  }
  if (category) filter.category = String(category);
  const [parts, categories] = await Promise.all([Part.find(filter).sort("name"), Part.distinct("category")]);
  res.json({ parts, categories });
}

export async function getSummary(req, res) {
  const parts = await Part.find().sort("quantity name");
  const count = (status) => parts.filter((p) => p.status === status).length;
  res.json({
    totalParts: parts.length,
    totalUnits: parts.reduce((sum, p) => sum + p.quantity, 0),
    low: count("low"),
    out: count("out"),
    reorder: parts.filter((p) => p.status !== "ok"),
    recent: await Movement.find().sort("-createdAt -_id").limit(5),
  });
}

export async function getPart(req, res) {
  const part = await Part.findById(req.params.id);
  if (!part) return res.status(404).json({ message: "This part does not exist" });
  res.json(part);
}

export async function createPart(req, res) {
  res.status(201).json(await Part.create(readFields(req.body)));
}

export async function updatePart(req, res) {
  const part = await Part.findById(req.params.id);
  if (!part) return res.status(404).json({ message: "This part does not exist" });
  part.set(readFields(req.body));
  res.json(await part.save()); // save() writes only the changed fields, so quantity is never touched
}

export async function deletePart(req, res) {
  // The quantity check is part of the delete, so stock cannot arrive in between.
  const deleted = await Part.findOneAndDelete({ _id: req.params.id, quantity: 0 });
  if (deleted) return res.json({ message: "Part deleted" });
  if (await Part.exists({ _id: req.params.id })) {
    return res.status(409).json({ message: "This part still has stock. Bring it to 0 before deleting it" });
  }
  res.status(404).json({ message: "This part does not exist" });
}
