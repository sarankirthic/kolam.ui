import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  TbBackground,
  TbBell,
  TbCompass,
  TbFlower,
  TbForms,
  TbGift,
  TbLayoutGrid,
  TbRobotFace,
  TbSelector,
  TbSparkles,
  TbStack2,
  TbVector,
  TbWand,
} from "react-icons/tb";

export type Entry = { id: string; name: string; note: string };
export type Group = {
  id: string;
  name: string;
  icon: IconType;
  color: string;
  load: () => Promise<{ default: Record<string, ReactNode> }>;
  entries: Entry[];
};

/* To add a component page: add an entry here, then a demo with the same id in that group's file. */
export const groups: Group[] = [
  {
    id: "showcase",
    name: "Showcase",
    icon: TbGift,
    color: "text-emerald-500",
    load: () => import("./showcase"),
    entries: [
      { id: "input-otp", name: "Input OTP", note: "One-time code field. Paste, autofill and screen readers work." },
      { id: "navigation-menu", name: "Navigation menu", note: "Site header with panels for grouped links." },
      { id: "video", name: "Video", note: "Play a YouTube video or your own file." },
      { id: "carousel", name: "Carousel", note: "Swipe, arrow keys or buttons." },
      { id: "ai-editor", name: "AI editor", note: "Select text to rewrite it. Connect onTransform to your model." },
      { id: "morphing-icons", name: "Morphing icons", note: "Twelve icons that turn into one another." },
      { id: "command-menu", name: "Command menu", note: "Search and run anything. Letters can be skipped." },
      { id: "toast", name: "Toast", note: "Brief messages. Timers wait while you point at them." },
      {
        id: "conversation",
        name: "Conversation",
        note: "Follows new messages unless you scroll up. Replies here are canned.",
      },
      { id: "halftone-dots", name: "Halftone dots", note: "Any image, or a slow wave, as printed dots." },
      { id: "particle-sphere", name: "Particle sphere", note: "A particle globe lit from one side. Drag to spin it." },
      { id: "idle-snow", name: "Idle snow", note: "Snow settles on the page while you are away. Brush it off." },
      {
        id: "audio-stream",
        name: "Audio stream",
        note: "A dotted sound wave. Follows a microphone, a file, or nothing.",
      },
      { id: "sound", name: "Sound", note: "Twenty-one sounds for a whole app, plus a desi set on Indian instruments." },
    ],
  },
  {
    id: "background",
    name: "Background",
    icon: TbBackground,
    color: "text-teal-600 dark:text-teal-400",
    load: () => import("./background"),
    entries: [
      { id: "kolam-pattern", name: "Kolam pattern", note: "A symmetrical kolam that draws itself, line by line, then starts another." },
      {
        id: "matrix-rain",
        name: "Matrix rain",
        note: "Falling columns of code. Pick a character set, or pass your own.",
      },
      { id: "liquid-gradient", name: "Liquid gradient", note: "Colors that flow like liquid. Move the pointer to push them." },
      { id: "glyph-clock", name: "Glyph clock", note: "The time in alien digits, tiled across the background." },
      { id: "starfield", name: "Starfield", note: "Stars that drift past, or rush by." },
      { id: "contour-lines", name: "Contour lines", note: "Height lines from a map of hills that slowly change." },
    ],
  },
  {
    id: "effects",
    name: "Effects",
    icon: TbSparkles,
    color: "text-indigo-500 dark:text-indigo-400",
    load: () => import("./effects"),
    entries: [
      { id: "split-flap", name: "Split flap", note: "A departure board. Letters flip round to the new text." },
      { id: "text-scramble", name: "Text scramble", note: "Text that settles out of random letters." },
      { id: "halftone-word", name: "Halftone word", note: "A huge word in dots that part around the pointer. Press for a ripple." },
      { id: "typewriter", name: "Typewriter", note: "Types a phrase, deletes it and types the next." },
      { id: "scratch-card", name: "Scratch card", note: "Rub off the cover to see what is under it." },
      { id: "spotlight-card", name: "Spotlight card", note: "An edge that lights up around the pointer." },
      { id: "confetti", name: "Confetti", note: "Paper thrown from any point you choose." },
    ],
  },
  {
    id: "generative",
    name: "Generative UI",
    icon: TbWand,
    color: "text-fuchsia-500 dark:text-fuchsia-400",
    load: () => import("./generative"),
    entries: [
      { id: "agent-map", name: "Agent map", note: "Places on a sketch map, with no tiles or API key." },
      { id: "product-cards", name: "Product cards", note: "Products an assistant found, in a row you can scroll." },
      { id: "composer", name: "Composer", note: "A drafted email with versions and undo." },
      { id: "image-generation", name: "Image generation", note: "A cloud of color that clears into the picture." },
      { id: "weather", name: "Weather", note: "Now, the next hours and the week. Sample data." },
      { id: "conversion", name: "Conversion", note: "Units or money. You pass the rates." },
      { id: "document-agent", name: "Document agent", note: "Suggested edits you accept or reject in place." },
      { id: "streaming-text", name: "Streaming text", note: "Words appear as they arrive." },
      { id: "inline-citations", name: "Inline citations", note: "Numbered sources with a preview on hover." },
      { id: "code-block", name: "Code block", note: "Light highlighting, line marks and copy." },
    ],
  },
  {
    id: "agents",
    name: "Agents",
    icon: TbRobotFace,
    color: "text-amber-600 dark:text-amber-500",
    load: () => import("./agents"),
    entries: [
      { id: "trace-waterfall", name: "Trace waterfall", note: "Every step of a run on one timeline." },
      { id: "task-list", name: "Task list", note: "Progress through a job, with retry." },
      { id: "workflow-queue", name: "Workflow queue", note: "Runs going from queued to deployed, newest on top." },
      { id: "plan-card", name: "Plan card", note: "Edit an agent's plan before it starts." },
      { id: "question-card", name: "Question card", note: "Lets an agent ask before it guesses." },
      { id: "reasoning-steps", name: "Reasoning steps", note: "Open while thinking, one line after." },
      { id: "chat-history", name: "Chat history", note: "Search, pin, rename and delete past chats." },
      { id: "message", name: "Message", note: "User and assistant turns with actions." },
      { id: "chat-input", name: "Chat input", note: "Grows as you type. Paste or attach files." },
      { id: "tool-call", name: "Tool call", note: "What a tool was given, what it returned and how it went." },
      { id: "approval-card", name: "Approval card", note: "An agent asks before it acts. Allow once, always or never." },
      { id: "diff-viewer", name: "Diff viewer", note: "What changed in a file, in one column or two." },
      { id: "terminal", name: "Terminal", note: "Command output as it arrives. For display only." },
      { id: "model-picker", name: "Model picker", note: "Compare speed, depth and context, then choose." },
      { id: "context-meter", name: "Context meter", note: "How full the context is, and what is filling it." },
      { id: "voice-mode", name: "Voice mode", note: "Listening, thinking and speaking, with mute." },
      { id: "artifact-panel", name: "Artifact panel", note: "Something an assistant made, with its code and versions." },
      { id: "prompt-suggestions", name: "Prompt suggestions", note: "Ways to start, so nobody faces an empty box." },
      { id: "response-compare", name: "Response compare", note: "Two answers side by side, with the names held back until you choose." },
    ],
  },
  {
    id: "content",
    name: "Content",
    icon: TbVector,
    color: "text-orange-600 dark:text-orange-500",
    load: () => import("./content"),
    entries: [
      { id: "table", name: "Table", note: "Sorting, selection and an empty state." },
      { id: "crm-table", name: "CRM table", note: "Contacts with search, stages and bulk actions." },
      { id: "grouped-table", name: "Grouped table", note: "Rows under headings that fold." },
      { id: "kanban-board", name: "Kanban board", note: "Drag cards, or hold Alt and use the arrow keys." },
      { id: "chart", name: "Chart", note: "Line, area and bar, with a table behind each one." },
      { id: "function-plot", name: "Function plot", note: "Curves drawn up to a moving point, with a glowing dot on each." },
      { id: "equation", name: "Equation", note: "Plain text as typeset maths. Click one to edit it." },
      { id: "region-map", name: "Region map", note: "India by state, as true shapes or as dots. Sample data." },
      {
        id: "globe",
        name: "Globe",
        note: "A 3D globe of dots. Drag to spin it, and switch arcs, nodes and text on or off.",
      },
      { id: "item", name: "Item", note: "A row for lists and settings." },
      { id: "avatar", name: "Avatar", note: "Initials when there is no photo." },
      { id: "badge", name: "Badge", note: "Small status labels." },
      { id: "marker", name: "Marker", note: "Hand-drawn emphasis for text." },
      { id: "kbd", name: "Kbd", note: "Press Ctrl, Shift or Esc and watch them light up." },
      { id: "attachment", name: "Attachment", note: "Ready, uploading and failed files." },
      { id: "image-gallery", name: "Image gallery", note: "A grid that opens into a viewer." },
      { id: "lightbox", name: "Lightbox", note: "Full view with zoom, swipe and arrow keys." },
      { id: "qr-code", name: "QR code", note: "Add a logo, pick a shape and color, then save it as SVG or PNG." },
      { id: "qr-tree", name: "QR tree", note: "A 3D tree that turns into a QR code when you look from above." },
      { id: "track-receipt", name: "Track receipt", note: "A top tracks list, printed like a shop receipt." },
      {
        id: "immerse-card",
        name: "Immerse card",
        note: "Introduces a partner with a logo, a short summary and tags. Can link to their page.",
      },
      { id: "hover-card", name: "Hover card", note: "A linked card that lifts on hover." },
      {
        id: "payment-card",
        name: "Payment card",
        note: "A payment card that leans toward the pointer. Click to flip it.",
      },
      { id: "advertisement", name: "Advertisement", note: "Clearly labelled, and easy to hide." },
      { id: "timeline", name: "Timeline", note: "Events in order, for activity or tracking." },
      { id: "stat-card", name: "Stat card", note: "One number, its change and its recent shape." },
      { id: "activity-heatmap", name: "Activity heatmap", note: "A year of days as small squares. Sample data." },
      { id: "cycle-ring", name: "Cycle ring", note: "A run of days as dots, with a kolam line looped around them. Sample data." },
      { id: "cycle-bars", name: "Cycle bars", note: "Repeating stretches of days, compared by length. Sample data." },
      { id: "event-calendar", name: "Event calendar", note: "Month and week views. Overlapping events sit side by side." },
      { id: "image-comparison", name: "Image comparison", note: "Drag the line to compare two pictures." },
      { id: "comment-thread", name: "Comment thread", note: "Replies, reactions and resolve." },
      { id: "gantt-chart", name: "Gantt chart", note: "Tasks across days, with progress and today marked." },
      { id: "org-chart", name: "Org chart", note: "Who reports to whom. Teams fold away." },
      { id: "funnel-chart", name: "Funnel chart", note: "How many reach each step, and where most leave." },
      { id: "gauge", name: "Gauge", note: "One reading on a dial, with named zones." },
      { id: "donut-chart", name: "Donut chart", note: "Parts of a whole. Point at one to read it." },
      { id: "radar-chart", name: "Radar chart", note: "A few things compared across the same measures." },
      { id: "treemap", name: "Treemap", note: "Sizes compared as areas, largest first." },
      { id: "uptime-bars", name: "Uptime bars", note: "How a service has been, one bar a day." },
      { id: "json-viewer", name: "JSON viewer", note: "Fold it, and copy the path to any value." },
      { id: "spreadsheet", name: "Spreadsheet", note: "A small sheet with formulas and full keyboard control." },
      { id: "pricing-table", name: "Pricing table", note: "Plans side by side, monthly or yearly." },
      { id: "audio-player", name: "Audio player", note: "One sound, with its shape to seek through." },
      { id: "countdown", name: "Countdown", note: "Days, hours, minutes and seconds until a moment." },
    ],
  },
  {
    id: "forms",
    name: "Forms",
    icon: TbForms,
    color: "text-blue-600 dark:text-blue-400",
    load: () => import("./forms"),
    entries: [
      { id: "form", name: "Form", note: "Checks on submit, then clears errors as you fix them." },
      { id: "input", name: "Input", note: "Text field with room for an icon or control." },
      {
        id: "phone-input",
        name: "Phone input",
        note: "Pick a country by flag, name or code. Paste +44 and it switches.",
      },
      { id: "input-dissolve", name: "Input dissolve", note: "Sent text breaks into dots." },
      { id: "textarea", name: "Textarea", note: "Grows with what you write." },
      { id: "tag-input", name: "Tag input", note: "Enter or comma adds, Backspace removes." },
      { id: "signature-pad", name: "Signature pad", note: "Draw with a finger, pen or mouse. Saves SVG." },
      { id: "button", name: "Button", note: "Six styles, five sizes and a loading state." },
      { id: "pill-button", name: "Pill button", note: "Uppercase pills that fill and lift on hover. Works as a link too." },
      { id: "toggle-group", name: "Toggle group", note: "Pick one, or several." },
      { id: "toolbar", name: "Toolbar", note: "One tab stop, then arrow keys." },
      { id: "checkbox", name: "Checkbox", note: "Checked, mixed and disabled." },
      { id: "radio-group", name: "Radio group", note: "Plain or as cards." },
      { id: "switch", name: "Switch", note: "For settings that apply right away." },
      { id: "slider", name: "Slider", note: "One value or a range." },
      { id: "magnetic-dropzone", name: "Magnetic dropzone", note: "Leans toward a file as you drag it in." },
      { id: "number-input", name: "Number input", note: "Type it, hold a button, or use the arrow keys." },
      { id: "password-input", name: "Password input", note: "Reveal it, and see what a new one still needs." },
      { id: "rating", name: "Rating", note: "Whole or half stars. Works in forms." },
      { id: "mention-input", name: "Mention input", note: "Suggests people after @ and commands after /." },
      { id: "inline-edit", name: "Inline edit", note: "Click text to change it. Escape cancels." },
      { id: "passcode-pad", name: "Passcode pad", note: "A number pad that shakes at a wrong code." },
      { id: "knob", name: "Knob", note: "A dial you turn by dragging. Hold Shift for fine changes." },
      { id: "slide-button", name: "Slide button", note: "Slide across to confirm. Slides back if it fails." },
      { id: "hold-button", name: "Hold button", note: "Press and hold to confirm. Let go to cancel." },
      { id: "split-button", name: "Split button", note: "One main action, with others in a menu." },
      { id: "copy-button", name: "Copy button", note: "Copies text and says so." },
      { id: "image-cropper", name: "Image cropper", note: "Move and zoom a picture in a frame, then save it." },
      { id: "query-builder", name: "Query builder", note: "Build a filter from rules, joined by and or or." },
      { id: "shortcut-recorder", name: "Shortcut recorder", note: "Set a keyboard shortcut by pressing it." },
      { id: "variant-picker", name: "Variant picker", note: "Size and color, with sold-out pairs struck through." },
    ],
  },
  {
    id: "selection",
    name: "Selection",
    icon: TbSelector,
    color: "text-cyan-600 dark:text-cyan-400",
    load: () => import("./selection"),
    entries: [
      { id: "select", name: "Select", note: "Type a letter to jump." },
      { id: "combobox", name: "Combobox", note: "Filter a long list, or add to it." },
      { id: "multi-select", name: "Multi select", note: "Several choices as removable chips." },
      { id: "filter-chips", name: "Filter chips", note: "Compact filters above a list." },
      { id: "calendar", name: "Calendar", note: "One date or a range. Full keyboard control." },
      { id: "cycle-calendar", name: "Cycle calendar", note: "A month of large days that can each carry a mark. Sample data." },
      { id: "tile-group", name: "Tile group", note: "Large tiles for quick choices on a phone." },
      { id: "seat-map", name: "Seat map", note: "Pick seats and see the total." },
      { id: "color-palette", name: "Color palette", note: "Click to copy. Shows text contrast." },
      { id: "color-picker", name: "Color picker", note: "Area, hue, hex and presets." },
      { id: "logo-picker", name: "Logo picker", note: "Choose a logo from a searchable grid." },
      { id: "emoji-picker", name: "Emoji picker", note: "Search by name, with recent picks." },
      { id: "date-picker", name: "Date picker", note: "A field that opens the calendar. One date or a range." },
      { id: "time-picker", name: "Time picker", note: "Type 930 or 9:30 pm, or pick from the list." },
      { id: "transfer-list", name: "Transfer list", note: "Move items between two lists." },
      { id: "cascader", name: "Cascader", note: "Narrow down one column at a time." },
      { id: "wheel-picker", name: "Wheel picker", note: "Columns that spin to a value, as on a phone." },
      { id: "sortable-list", name: "Sortable list", note: "Drag to reorder, or use the arrow keys." },
      { id: "month-picker", name: "Month picker", note: "A month and a year, for expiry dates and reports." },
      { id: "availability-grid", name: "Availability grid", note: "Drag to paint the hours you are free." },
    ],
  },
  {
    id: "layout",
    name: "Layout",
    icon: TbLayoutGrid,
    color: "text-lime-600 dark:text-lime-500",
    load: () => import("./layout"),
    entries: [
      { id: "bento-grid", name: "Bento grid", note: "Boxes of different sizes that fit together, with moving parts." },
      {
        id: "floating-icons",
        name: "Floating icons",
        note: "Icon tiles drifting around your text, over glowing dots.",
      },
      { id: "card", name: "Card", note: "Header, body and footer." },
      { id: "accordion", name: "Accordion", note: "Questions that open one at a time." },
      { id: "collapsible", name: "Collapsible", note: "One section that shows or hides." },
      { id: "aspect-ratio", name: "Aspect ratio", note: "Holds a shape, and eases into a new one." },
      { id: "logo-carousel", name: "Logo carousel", note: "A moving strip you can pause." },
      { id: "separator", name: "Separator", note: "Lines, with or without a label." },
      { id: "scroll-area", name: "Scroll area", note: "Fades the edge that hides more." },
      { id: "resizable", name: "Resizable", note: "Drag the divider, or use arrow keys." },
      { id: "direction", name: "Direction", note: "Right-to-left, including menu behaviour." },
      { id: "card-stack", name: "Card stack", note: "A pile of cards to swipe through." },
      { id: "folder-card", name: "Folder card", note: "A glass folder. Press it and the sheets inside fan open." },
      { id: "swipe-actions", name: "Swipe actions", note: "A row that slides aside to show its actions." },
      { id: "virtual-list", name: "Virtual list", note: "Fifty thousand rows, and only the visible ones drawn." },
    ],
  },
  {
    id: "navigation",
    name: "Navigation",
    icon: TbCompass,
    color: "text-rose-600 dark:text-rose-400",
    load: () => import("./navigation"),
    entries: [
      { id: "tabs", name: "Tabs", note: "Switch views in place." },
      { id: "breadcrumb", name: "Breadcrumb", note: "Long trails fold into a menu." },
      { id: "pagination", name: "Pagination", note: "Pages with gaps for long lists." },
      { id: "sidebar", name: "Sidebar", note: "Sections, nested links and a narrow mode." },
      { id: "menubar", name: "Menubar", note: "Desktop-style menus." },
      { id: "stepper", name: "Stepper", note: "Where you are in a set of steps." },
      { id: "tree-view", name: "Tree view", note: "Files that nest. Arrow keys open and close folders." },
      { id: "table-of-contents", name: "Table of contents", note: "Marks the heading you are reading." },
      { id: "dock", name: "Dock", note: "Icons that swell under the pointer." },
      { id: "bottom-nav", name: "Bottom nav", note: "The bar at the bottom of a phone app." },
      { id: "speed-dial", name: "Speed dial", note: "A round button that opens into a few actions." },
      { id: "radial-menu", name: "Radial menu", note: "Actions in a circle. Point in a direction to aim." },
    ],
  },
  {
    id: "overlays",
    name: "Overlays",
    icon: TbStack2,
    color: "text-violet-600 dark:text-violet-400",
    load: () => import("./overlays"),
    entries: [
      { id: "dialog", name: "Dialog", note: "A focused task, or a decision that needs an answer." },
      { id: "sheet", name: "Sheet", note: "A side panel for detail or settings." },
      { id: "drawer", name: "Drawer", note: "Rises from the bottom. Pull down to close." },
      { id: "popover", name: "Popover", note: "A small panel beside its button." },
      { id: "hover-preview", name: "Hover preview", note: "More about a link before you follow it." },
      { id: "tooltip", name: "Tooltip", note: "Names a control on hover or focus." },
      { id: "dropdown-menu", name: "Dropdown menu", note: "Actions with shortcuts and nested menus." },
      { id: "context-menu", name: "Context menu", note: "Right-click, or press and hold." },
      { id: "product-tour", name: "Product tour", note: "Points at parts of a page, one at a time." },
      { id: "notification-center", name: "Notification center", note: "A bell with a count that opens an inbox." },
      { id: "confirm-popover", name: "Confirm popover", note: "Asks if you are sure, right beside the button." },
      { id: "cookie-consent", name: "Cookie consent", note: "Saying no is as easy as saying yes." },
    ],
  },
  {
    id: "feedback",
    name: "Feedback",
    icon: TbBell,
    color: "text-yellow-600 dark:text-yellow-400",
    load: () => import("./feedback"),
    entries: [
      { id: "alert", name: "Alert", note: "Messages that stay on the page." },
      { id: "progress", name: "Progress", note: "Measured, or just busy." },
      { id: "spinner", name: "Spinner", note: "For waits under a few seconds." },
      { id: "skeleton", name: "Skeleton", note: "Holds the layout while content loads." },
      { id: "empty", name: "Empty", note: "What to do when there is nothing yet." },
      { id: "banner", name: "Banner", note: "One line across the page. Remembers when it was closed." },
      { id: "progress-ring", name: "Progress ring", note: "Progress in a circle, with a tick at the end." },
      { id: "upload-queue", name: "Upload queue", note: "Files on their way up, with retry and cancel." },
    ],
  },
  {
    id: "indian",
    name: "Indian",
    icon: TbFlower,
    color: "text-pink-600 dark:text-pink-400",
    load: () => import("./indian"),
    entries: [
      { id: "upi-payment", name: "UPI payment", note: "A code to scan, with a countdown. The one shown is not real." },
      { id: "rupee-input", name: "Rupee input", note: "Lakh and crore commas as you type, and the amount in words." },
      { id: "rangoli-loader", name: "Rangoli loader", note: "A small kolam drawn in one line while you wait." },
      { id: "festival-effects", name: "Festival effects", note: "Lamps, colored powder or kites. Press to throw powder." },
      { id: "language-picker", name: "Language picker", note: "Indian languages, each in its own script." },
      { id: "gst-breakdown", name: "GST breakdown", note: "CGST and SGST, or IGST between states. Sample rates." },
      { id: "emi-calculator", name: "EMI calculator", note: "Monthly loan payments, and how much is interest." },
      { id: "cricket-scorecard", name: "Cricket scorecard", note: "The chase, the last over and who is batting." },
      { id: "toran", name: "Toran", note: "A garland of flowers and mango leaves for the top of a page." },
    ],
  },
];

export const entries = groups.flatMap((group) => group.entries.map((entry) => ({ ...entry, group })));
export const pathTo = (id: string) => `/components/${id}`;
export const playgroundTo = (id: string) => `/playground/${id}`;

const sources = import.meta.glob<string>("../components/ui/kolam/*.tsx", { query: "?raw", import: "default" });
/** Components made of several files live in a folder, and this is the main one. */
const folders: Record<string, string> = { globe: "Globe.tsx" };
export const fileName = (id: string) => folders[id] ?? `${id}.tsx`;
const folderSources = import.meta.glob<string>("../components/ui/kolam/*/*.tsx", { query: "?raw", import: "default" });
const styles = import.meta.glob<string>("../components/ui/kolam/*.css", { query: "?raw", import: "default" });

export type Details = {
  packages: string[];
  files: string[];
  doc?: string;
  parts: {
    name: string;
    native?: string;
    props: { name: string; type: string; required?: boolean; default?: string }[];
  }[];
};

const loaded = new Map<string, Promise<unknown>>();
function once<T>(key: string, load: () => Promise<T>) {
  if (!loaded.has(key)) loaded.set(key, load());
  return loaded.get(key) as Promise<T>;
}
/** A component's own source file. */
export const loadSource = (id: string) =>
  once(
    `source:${id}`,
    folders[id] ? folderSources[`../components/ui/kolam/${id}/${folders[id]}`] : sources[`../components/ui/kolam/${id}.tsx`],
  );
/** Its stylesheet if it has one, otherwise the shared theme and keyframes. */
export const loadStyles = (id: string) =>
  once(`styles:${id}`, async () => {
    const own = styles[`../components/ui/kolam/${id}.css`];
    if (own) return own();
    if (id === "globe") return (await import("../components/ui/kolam/globe/core/styles")).REGION_GLOBE_CSS.trim();
    const { default: shared } = await import("../index.css?raw");
    return shared.split("/* Used by the app pages")[0].trim();
  });
/** Props, packages and files, written by `npm run details`. */
export const loadDetails = (id: string) =>
  once(`details:${id}`, async () => {
    const { default: all } = await import("./details.json");
    return (all as Record<string, Details>)[id];
  });
