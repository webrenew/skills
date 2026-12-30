#!/usr/bin/env node
// Builds the skill tables in README.md from catalog.json, and checks that the two agree
// with the skill folders.
//
//   node scripts/catalog.mjs          write README.md
//   node scripts/catalog.mjs --check  change nothing; exit 1 when something is wrong
//
// catalog.json is the one place that says which area a skill is in, the order, the skill
// to start with, and who the skill is for. webrenew.com/skills reads the same file.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const START = "<!-- catalog:start (made by scripts/catalog.mjs from catalog.json; do not edit by hand) -->"
const END = "<!-- catalog:end -->"
const REPOSITORY_URL = "https://github.com/webrenew/skills"
const AUDIENCES = { business: "Business", developer: "Developers" }
const FORBIDDEN_DASH = /[\u2013\u2014]/

/** Folders in the repository root that hold a skill. */
function skillFolders() {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort()
}

/** The `name:` value in a SKILL.md frontmatter, or undefined. */
function frontmatterName(folder) {
  const text = readFileSync(join(root, folder, "SKILL.md"), "utf8")
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? ""
  return /^name:\s*(.+)$/m.exec(frontmatter)?.[1].trim()
}

function checkText(problems, where, value) {
  if (typeof value !== "string" || value.trim() === "") problems.push(`${where}: missing text`)
  else if (FORBIDDEN_DASH.test(value)) problems.push(`${where}: has an em dash or an en dash`)
  else if (value.includes("|")) problems.push(`${where}: has a "|", which breaks the README table`)
  else if (/[\r\n]/.test(value)) problems.push(`${where}: has a line break, which breaks the README table`)
}

/** The value when it is a list, and an empty list when it is missing or another shape. */
function listOf(value) {
  return Array.isArray(value) ? value : []
}

function checkArea(problems, area, seenAreas) {
  const where = `area "${area.id}"`
  if (!/^[a-z][a-z-]*$/.test(area.id ?? "")) problems.push(`${where}: id must be lowercase letters and hyphens`)
  if (seenAreas.has(area.id)) problems.push(`${where}: listed twice`)
  seenAreas.add(area.id)
  checkText(problems, `${where} name`, area.name)
  checkText(problems, `${where} summary`, area.summary)
  if (area.startNote !== undefined) checkText(problems, `${where} startNote`, area.startNote)
  if (area.installWith !== undefined && !Array.isArray(area.installWith)) problems.push(`${where}: installWith must be a list`)
  if (!Array.isArray(area.skills) || area.skills.length === 0) {
    problems.push(`${where}: needs at least one skill`)
    return
  }
  if (area.skills[0]?.name !== area.start) problems.push(`${where}: "start" must be its first skill`)
}

function checkSkill(problems, skill, area, seenSkills, folders) {
  if (typeof skill?.name !== "string") {
    problems.push(`area "${area.id}": each skill needs a "name"`)
    return
  }
  const where = `skill "${skill.name}"`
  if (seenSkills.has(skill.name)) problems.push(`${where}: listed in "${seenSkills.get(skill.name)}" and "${area.id}"`)
  seenSkills.set(skill.name, area.id)
  if (!folders.has(skill.name)) {
    problems.push(`${where}: no folder with a SKILL.md`)
    return
  }
  if (frontmatterName(skill.name) !== skill.name) problems.push(`${where}: SKILL.md "name:" does not match the folder`)
  checkText(problems, `${where} summary`, skill.summary)
  if (!(skill.audience in AUDIENCES)) problems.push(`${where}: audience must be one of ${Object.keys(AUDIENCES).join(", ")}`)
}

/** Every reason the catalog does not match the folders, as plain sentences. */
function findProblems(catalog) {
  const problems = []
  if (!Array.isArray(catalog?.areas)) return ['catalog.json: "areas" must be a list']
  const folders = new Set(skillFolders())
  const seenAreas = new Set()
  const seenSkills = new Map()

  const areas = catalog.areas.filter((area) => typeof area === "object" && area !== null && !Array.isArray(area))
  if (areas.length < catalog.areas.length) problems.push('catalog.json: each entry in "areas" must be an object')

  for (const area of areas) {
    checkArea(problems, area, seenAreas)
    for (const skill of listOf(area.skills)) checkSkill(problems, skill, area, seenSkills, folders)
  }
  for (const area of areas) {
    for (const extra of listOf(area.installWith)) {
      if (!seenSkills.has(extra)) problems.push(`area "${area.id}": installWith names "${extra}", which is not in the catalog`)
      if (seenSkills.get(extra) === area.id) problems.push(`area "${area.id}": installWith repeats its own skill "${extra}"`)
    }
  }
  for (const folder of folders) {
    if (!seenSkills.has(folder)) problems.push(`folder "${folder}": not in catalog.json`)
  }
  return problems
}

function installCommand(names) {
  return `npx skills add ${REPOSITORY_URL} --skill ${names.join(" ")}`
}

function areaSection(area) {
  const names = area.skills.map((skill) => skill.name)
  const rows = area.skills.map(
    (skill) => `| [${skill.name}](./${skill.name}) | ${skill.summary} | ${AUDIENCES[skill.audience]} |`,
  )
  const start = [`Start with \`${area.start}\`.`, area.startNote].filter(Boolean).join(" ")
  return [
    `## ${area.name}`,
    "",
    area.summary,
    "",
    "| Skill | What it gives you | For |",
    "|-------|-------------------|-----|",
    ...rows,
    "",
    start,
    "",
    "```bash",
    installCommand([...names, ...(area.installWith ?? [])]),
    "```",
  ].join("\n")
}

function catalogBlock(catalog) {
  const total = catalog.areas.reduce((count, area) => count + area.skills.length, 0)
  const lead =
    `${total} skills in ${catalog.areas.length} areas. Each area is one job. ` +
    'The "For" column says who asks for the skill: a business owner, or the developer who builds the site.'
  return [START, "", lead, "", catalog.areas.map(areaSection).join("\n\n"), "", END].join("\n")
}

function replaceBlock(readme, block) {
  const from = readme.indexOf(START)
  const to = readme.indexOf(END)
  if (from === -1 || to === -1 || to < from) throw new Error("README.md has no catalog markers")
  return readme.slice(0, from) + block + readme.slice(to + END.length)
}

const check = process.argv.includes("--check")
const catalog = JSON.parse(readFileSync(join(root, "catalog.json"), "utf8"))
const problems = findProblems(catalog)

if (problems.length > 0) {
  console.error(`catalog.json has ${problems.length} problem(s):\n${problems.map((problem) => `  - ${problem}`).join("\n")}`)
  process.exit(1)
}
// Past this line the catalog has the shape the README builder expects.

const readmePath = join(root, "README.md")
const current = readFileSync(readmePath, "utf8")
const next = replaceBlock(current, catalogBlock(catalog))

if (current === next) {
  console.log("README.md matches catalog.json.")
} else if (check) {
  console.error("README.md is out of date. Run: node scripts/catalog.mjs")
  process.exit(1)
} else {
  writeFileSync(readmePath, next)
  console.log("README.md updated from catalog.json.")
}
