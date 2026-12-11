import {
  ArtTile,
  ColorTile,
  LayoutTile,
  TypeTile,
} from "@/components/stage/claude-atoms"
import {
  ButtonsTile,
  CarouselTile,
  FormsTile,
  MOLECULE_STEPS,
  MenuTile,
  ScaleTile,
  SelectTile,
  TabsTile,
  TooltipTile,
} from "@/components/stage/claude-molecules"
import { DemoCursor } from "@/components/work/claude/demo-cursor"

// The Claude.com atoms and molecules on the Stage as one bento box of eight
// tiles (Leo, 2026-12-09: "merge atoms and molecules into 1 big bento
// box"; they were a segment and a box of four each until then). Three
// rows: color, typography, and layout; the buttons and the form controls,
// with the menu beside them down two rows; iconography and the tooltip.
// One demo cursor tries the molecules in turn; the atoms have nothing to
// press. Laid out by `.stg-bento` and `.stg-basics` in src/stage.css.
export function BasicsBento() {
  return (
    <div className="stg-zoom">
      <DemoCursor
        steps={MOLECULE_STEPS}
        className="stg-bento stg-basics stg-basics-c"
      >
        <ColorTile className="stg-span-5 stg-a-color" />
        <TypeTile className="stg-span-4 stg-a-type" />
        <LayoutTile className="stg-span-3 stg-a-layout" />
        <ButtonsTile className="stg-span-5 stg-m-buttons" />
        <FormsTile className="stg-span-4 stg-m-forms" />
        <MenuTile className="stg-span-3 stg-rows-2 stg-m-menu" />
        <ArtTile className="stg-span-4 stg-a-art" />
        <TooltipTile className="stg-span-5 stg-m-tooltip" />
        <ScaleTile className="stg-x-scale" />
        <TabsTile className="stg-x-tabs" />
        <SelectTile className="stg-x-select" />
        <CarouselTile className="stg-x-carousel" />
      </DemoCursor>
    </div>
  )
}
