// One page per published case study and language. Drafts are left out.
const { items } = require("./caseStudies.json");

module.exports = items
  .filter((c) => c.status === "published" && c.verified === true)
  .flatMap((c) => [
    { ...c, lang: "en", url: `/en/case-studies/${c.slug}/` },
    { ...c, lang: "es", url: `/es/casos-de-estudio/${c.slug}/` },
  ]);
