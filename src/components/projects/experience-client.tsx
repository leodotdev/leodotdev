import React from "react"
import { Button } from "@/components/ui/button"
import { ROW, ROW_LINK, RowContent } from "@/components/projects/list-row"
import {
  SHEET,
  ShowMoreButton,
  useShowMore,
} from "@/components/projects/show-more"
import { cn } from "@/lib/utils"
import { TbArrowUpRight, TbDownload } from "react-icons/tb"
import type { Experience } from "@/server/db/schema"

interface ExperienceClientProps {
  experiences: Experience[]
}

function CompanyLink({ exp }: { exp: Experience }) {
  if (!exp.companyUrl) return <span>{exp.company}</span>
  return (
    <a
      className={ROW_LINK}
      href={exp.companyUrl}
      target="_blank"
      onClick={(e) => e.stopPropagation()}
    >
      {exp.company}
    </a>
  )
}

const splitList = (s: string | null) =>
  (s ?? "").split(",").map((x) => x.trim())

/**
 * "Project: A" or "Projects: A & B". `project` and `projectUrl` hold
 * comma-separated lists, matched by position.
 */
function ProjectLinks({ exp }: { exp: Experience }) {
  const names = splitList(exp.project).filter(Boolean)
  const urls = splitList(exp.projectUrl)
  return (
    <>
      {names.length > 1 ? "Projects: " : "Project: "}
      {names.map((name, i) => (
        <React.Fragment key={name}>
          {i > 0 && (i === names.length - 1 ? " & " : ", ")}
          {urls[i] ? (
            <a
              className="hover:text-tint hover:underline"
              href={urls[i]}
              target="_blank"
              onClick={(e) => e.stopPropagation()}
            >
              {name}
            </a>
          ) : (
            <span>{name}</span>
          )}
        </React.Fragment>
      ))}
    </>
  )
}

/**
 * The two résumé buttons, at the right of the section's heading. They are
 * the same on the page and on its loading skeleton, which has nothing to
 * wait for here.
 */
// One grouped button (Leo, 2026-11-30): the two pills 2px apart,
// each keeping its round outer end and meeting the other with a
// slightly rounded one. The round end is half the pill's 36px
// height, written out: beside the pill's own endless radius the
// browser scales every corner down together, and the 6px one came
// out square. The sides are padded by eye (Leo, 2026-11-30: "fix
// the optical alignment"): a round end takes room from what is
// beside it and a nearly square one does not, so the ink stops
// 18px short of each round end and 14px short of where the two
// meet, measured to the letters and the icons' strokes (an icon's
// own box is wider than its drawing, the arrow's more than the
// download's). The corners where they meet are squircles, like
// every other corner on the site (the pill's own class makes all
// four round, which is right only for its ends): 10px, and a
// plain round 6px in a browser without `corner-shape` (Safari,
// Firefox), where a round corner reads rounder than a squircle
// of its radius, as the menu's 20px is 12px there.
export function ResumeButtons({
  short,
}: {
  /** The Stage layout's: "Resume" and "PDF", in the regular weight, as two
      buttons of their own and not a pair joined in the middle (Leo,
      2026-12-09: "resume and pdf can be 2 separate buttons"). */
  short?: boolean
}) {
  return (
    <div
      role="group"
      aria-label="Résumé"
      // (Short, the buttons are plain until the pointer is on them, so
      // the pair hangs 15px past the column's edge: the download icon then
      // ends where the rows' dates do. Leo, 2026-12-09: "pdf + icon should
      // align with the other txt here".)
      className={cn("flex", short ? "-mr-[15px]" : "gap-0.5")}
    >
      <Button
        variant="pill"
        className={cn(
          short
            ? "font-normal"
            : "rounded-l-[18px] rounded-r-[6px] pr-3 [corner-shape:round_squircle_squircle_round] supports-[corner-shape:squircle]:rounded-r-[10px]"
        )}
        render={<a href="/resume" target="_blank" />}
      >
        {short ? "Résumé" : "View résumé"}
        <TbArrowUpRight className="-mr-1 ml-1 h-4 w-4 text-muted-foreground" />
      </Button>
      <Button
        variant="pill"
        className={cn(
          short
            ? "font-normal"
            : "rounded-l-[6px] rounded-r-[18px] pr-[18px] pl-3 [corner-shape:squircle_round_round_squircle] supports-[corner-shape:squircle]:rounded-l-[10px]"
        )}
        data-wave-click
        render={
          <a
            href="/Leo-SF-Resume-May-2025.pdf"
            download="Leo-Succar-Resume.pdf"
          />
        }
      >
        {short ? "PDF" : "Download PDF"}
        <TbDownload className="-mr-1 ml-1 h-4 w-4 text-muted-foreground" />
      </Button>
    </div>
  )
}

/** The company, with the name it has now where it has changed. */
const company = (exp: Experience) =>
  exp.displayName ? (
    <>
      {exp.displayName} (now <CompanyLink exp={exp} />)
    </>
  ) : (
    <CompanyLink exp={exp} />
  )

/** A row's team, client, and projects, as one run of small text. The
    Stage's column leaves the projects out (`bare`; Leo, 2026-12-09:
    "remove Projects: Claude.ai & Anthropic.com and Project:
    Earn.sapien.io"), and the team (2026-12-10: "remove Team: Identity &
    Multi-profile Experience and from the other too"). */
const rest = (exp: Experience, bare?: boolean) => (
  <>
    {!bare && exp.team}
    {exp.projectCompany && (
      <>
        Client:{" "}
        {exp.projectCompanyUrl ? (
          <a
            className="hover:text-tint hover:underline"
            href={exp.projectCompanyUrl}
            target="_blank"
            onClick={(e) => e.stopPropagation()}
          >
            {exp.projectCompany}
          </a>
        ) : (
          <span>{exp.projectCompany}</span>
        )}
        {exp.project && !bare && ", "}
      </>
    )}
    {exp.project && !bare && <ProjectLinks exp={exp} />}
  </>
)

export function ExperienceClient({
  experiences,
  short,
}: ExperienceClientProps & { short?: boolean }) {
  const { sectionRef, visible, toggle } = useShowMore(experiences, "experience")

  return (
    <div id="experience" ref={sectionRef} className={SHEET}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-9 pb-6 md:px-12">
        <div className="font-semibold">Experience</div>
        <ResumeButtons short={short} />
      </div>

      <div className="flex flex-col [&>*+*]:-mt-[0.5px]">
        {visible.map((exp) => (
          <div
            key={exp.id}
            data-wave
            className={cn(ROW, "cursor-pointer")}
            onClick={() => {
              const url = exp.companyUrl
              if (url) window.open(url, "_blank")
            }}
          >
            <RowContent
              logo={exp.logo}
              roundLogo={exp.roundLogo}
              fallback={exp.company.charAt(0)}
              title={exp.position}
              // On the Stage's column the company is the small line under
              // the title, over the team and client, and
              // "Contract" goes to the right with the place and the dates
              // (Leo, 2026-12-09: "also move co name under title, move
              // contract to be alongside date and place").
              detail={
                short ? (
                  <>
                    <span className="block">{company(exp)}</span>
                    {exp.projectCompany && (
                      <span className="block">{rest(exp, true)}</span>
                    )}
                  </>
                ) : (
                  (exp.contract || exp.team || exp.project) && (
                    <>
                      {exp.contract && "Contract"}
                      {exp.contract &&
                        (exp.projectCompany || exp.project || exp.team) &&
                        ", "}
                      {rest(exp)}
                    </>
                  )
                )
              }
              name={short ? undefined : company(exp)}
              kind={short && exp.contract ? "Contract" : undefined}
              location={exp.location}
              duration={exp.duration}
            />
          </div>
        ))}
      </div>

      <ShowMoreButton toggle={toggle} />
    </div>
  )
}
