import { PlansEnterpriseDoc } from "@/components/work/claude/pages/templates/plans-enterprise"
import { PlansMaxDoc } from "@/components/work/claude/pages/templates/plans-max"
import { PlansTeamDoc } from "@/components/work/claude/pages/templates/plans-team"
import { SolutionsAiAgentsDoc } from "@/components/work/claude/pages/templates/solutions-ai-agents"
import { SolutionsCodingDoc } from "@/components/work/claude/pages/templates/solutions-coding"
import { SolutionsCustomerSupportDoc } from "@/components/work/claude/pages/templates/solutions-customer-support"
import { SolutionsEducationDoc } from "@/components/work/claude/pages/templates/solutions-education"
import { SolutionsFinancialServicesDoc } from "@/components/work/claude/pages/templates/solutions-financial-services"
import { SolutionsGovernmentDoc } from "@/components/work/claude/pages/templates/solutions-government"

// Templates that come as a set are one chapter (Leo, 2026-11-29): the three
// plan pages, and the six solution pages. Each page is a block of the
// chapter, named for its plan or solution, with an address of its own
// (`#plans-max`, `#solutions-coding`: what each was as a chapter).

/** The Plans chapter: the Max, Team, and Enterprise pages. */
export function PlansDoc() {
  return (
    <>
      <PlansMaxDoc />
      <PlansTeamDoc />
      <PlansEnterpriseDoc />
    </>
  )
}

/** The Solutions chapter: a page per solution, in the file's order. */
export function SolutionsDoc() {
  return (
    <>
      <SolutionsAiAgentsDoc />
      <SolutionsCodingDoc />
      <SolutionsCustomerSupportDoc />
      <SolutionsEducationDoc />
      <SolutionsFinancialServicesDoc />
      <SolutionsGovernmentDoc />
    </>
  )
}
