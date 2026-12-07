Multi-Brand Agency CRM \& Sales Engine (Full PRD)

Phase 1: System Topology, Schema, Permission Matrix \& Finite State Machines

1\. High-Level Architectural Foundations

The application is a single-tenant or multi-tenant system designed specifically for offshore agencies operating US-facing book publishing and ghostwriting brands.

Frontend: Next.js 15 App Router, Tailwind CSS v4, Lucide-React icons, Radix UI primitives.

State Management for Prototype: React Context API (CRMContext.tsx) with fully hydrated in-memory seed stores, zero external backend dependencies needed during initial Antigravity generation.

Real-time Event Emulation: Simulated event bus handling inbound chat pings, live visitor keystrokes, and SLA ticker updates using standard browser intervals and dispatch events.

Security \& Persona Layer: Strict data masking where front-line reps interact exclusively through brand-locked pseudonyms and virtual DID lines, with raw customer phone numbers and emails masked by default.

2\. Relational Entity Schema

Entity: Tenants

id: Unique text string / UUID

company\_name: Official agency business name (e.g., Apex Media Holdings LLC)

created\_at: ISO timestamp

Entity: Brands

id: Unique identifier (e.g., brand\_01)

tenant\_id: Reference to parent tenant

brand\_name: Public-facing brand name (e.g., Apex Publishing Hub)

legal\_entity\_name: US-facing legal entity on contracts (e.g., Apex Media Publishing LLC)

domain: Registered web domain (e.g., apexpublishers.com)

support\_email: Public contact email

primary\_color: Hex color used for UI accents and badges (e.g., #4f46e5)

logo\_url: Static path to brand logo asset

watermark\_url: Transparent PNG stamp applied to preview assets

stripe\_account\_id: Connected Stripe merchant ID

created\_at: ISO timestamp

Entity: Users (Real Staff)

id: Unique identifier (e.g., usr\_ali)

tenant\_id: Reference to tenant

real\_full\_name: Legal staff name (e.g., Ali Khan)

login\_email: Internal login credential

role: User role enum (owner, team\_lead, seller, marketer)

is\_active: Boolean status flag

max\_concurrent\_chats: Integer (default 3)

Entity: Personas (Brand Aliases)

id: Unique identifier (e.g., pers\_01)

user\_id: Reference to real staff user

brand\_id: Reference to brand

pseudonym: Public alias used in sales (e.g., Mark Davis)

title: Professional title (e.g., Senior Acquisitions Director)

brand\_email: Dedicated alias email (e.g., mark@apexpublishers.com)

phone\_did: Dedicated US virtual number (e.g., +1 (512) 890-3411)

signature\_img\_url: PNG of the digital signature asset

is\_active: Boolean status flag

Entity: Permission Matrix

user\_id: Reference to user

can\_assign\_leads: Boolean (Owner / Team Lead: true, Seller: false)

can\_create\_brands: Boolean (Owner: true, others: false)

can\_export\_csv: Boolean (Owner: true, all floor staff: false)

can\_view\_unmasked\_phone: Boolean (Owner: true, Seller: false)

can\_override\_brand\_collision: Boolean (Owner: true, Team Lead: true, Seller: false)

can\_generate\_payment\_links: Boolean (All sales roles: true, guarded by price floor)

can\_view\_all\_brands: Boolean (Owner: true, Sellers: scoped to assigned personas)

Entity: Leads

id: Formatted tracking string (e.g., LEAD-9042)

tenant\_id: Reference to tenant

target\_brand\_id: Reference to currently active brand

assigned\_seller\_id: Reference to real staff user

assigned\_persona\_id: Reference to active persona

first\_name: Customer first name

last\_name: Customer last name

email: Customer email address (masked in UI for sellers)

phone: Customer phone number (masked in UI for sellers)

location\_city: Customer geographic city

location\_state: Customer geographic state/region

location\_country: ISO country code (default US)

source\_channel: Acquisition source (e.g., Google CPC, Meta Ads, Inbound Chat)

genre: Manuscript category (e.g., Epic Fantasy, Business Memoir)

target\_word\_count: Integer manuscript length

estimated\_budget: Numerical USD deal target

status: Lead lifecycle enum (unassigned, hot\_assigned, in\_negotiation, cold\_snoozed, cold\_reengagement\_due, closed\_won, dead\_dnc)

sla\_deadline: ISO timestamp for required interaction

is\_sla\_breached: Boolean flag indicating overdue status

hours\_overdue: Integer counter for breached time

cold\_reason: Categorized archival reason

snoozed\_until: ISO timestamp for scheduled follow-up

visitor\_uuid: Persistent browser cookie token for returning visitor resolution

created\_at: ISO timestamp

updated\_at: ISO timestamp

Entity: Lead Timeline Events

id: Unique event identifier

lead\_id: Reference to lead

brand\_id: Reference to brand context

actor\_user\_id: Reference to user who took action

actor\_persona\_id: Reference to persona used

event\_type: Interaction type enum (chat\_transcript, email\_thread, call\_log, contract\_sent, payment\_logged, status\_changed)

title: Brief summary header

raw\_content: Full unformatted text or transcript

ai\_summary\_bullets: Array of clean summary strings

extracted\_metadata: Key-value object (word count, budget, key objections)

created\_at: ISO timestamp

Entity: Contracts

id: Unique tracking identifier

contract\_unique\_hash: 64-character verification string

lead\_id: Reference to lead

brand\_id: Reference to brand

seller\_id: Reference to user

persona\_id: Reference to persona

type: Document type enum (nda, publishing\_agreement, addendum)

status: Document state enum (draft, sent, viewed, signed, voided)

deal\_amount: Total contract valuation in USD

upfront\_deposit: Initial deposit required in USD

pdf\_snapshot\_url: Path to generated document asset

terms\_snapshot: Structured object capturing selected scope checkboxes

sent\_at: ISO timestamp

opened\_at: ISO timestamp

signed\_at: ISO timestamp

Entity: Payments

id: Unique transaction identifier

lead\_id: Reference to lead

contract\_id: Reference to contract

brand\_id: Reference to brand

seller\_id: Reference to user

persona\_id: Reference to persona

stripe\_payment\_link\_id: Unique external checkout link ID

stripe\_transaction\_id: Verified Stripe receipt charge ID

amount\_paid: Numerical USD amount

is\_verified: Boolean validation flag

paid\_at: ISO timestamp

Entity: Work Samples

id: Unique asset identifier

brand\_id: Reference to brand

niche\_category: Category label (Fantasy, Memoir, Childrens, Layout, Audio)

media\_type: File type enum (image, pdf, audio, video)

title: Descriptive sample title

file\_url: Static path to resource

thumbnail\_url: Static path to thumbnail or icon

watermark\_applied: Boolean status

tags: Array of string search descriptors

Entity: Proactive Triggers

id: Unique trigger identifier

brand\_id: Reference to brand

name: Internal rule title (e.g., High-Intent Pricing Lurk)

time\_on\_page\_threshold: Integer seconds

url\_pattern: Substring match for target URL

minimum\_visit\_count: Integer threshold

auto\_message\_body: Text dispatched into web chat

persona\_id: Reference to persona assigned to send message

is\_active: Boolean status flag

3\. Core Finite State Machines

State Machine A: Cross-Brand Collision Detection \& Prevention

This state machine runs whenever an agent attempts to open an email composer, initiate a chat, or log an interaction against a lead.

Trigger Action: Agent clicks to initiate communication with a lead.

Identification Lookup: System runs an immediate composite lookup against all existing leads in the database by matching normalized phone number and email address.

Branch 1 (No Past Record): Lead is pristine. Interaction opens immediately without friction.

Branch 2 (Record Exists Under Same Brand): Lead belongs to the same brand. Standard lead workflow proceeds.

Branch 3 (Record Exists Under Sister Brand):

System evaluates the agent identity.

Case A (Different Rep): The lead was handled months ago by Rep A under Brand A. Rep B is now pitching Brand B. The system displays an informational badge: "Lead contacted 4 months ago under Apex by Agent Bilal. Clean separation preserved." Action continues.

Case B (Same Rep Persona Conflict): The active Rep previously pitched this customer under Brand A as Persona "Mark Davis", and is now attempting to communicate under Brand B as Persona "David Miller".

System triggers a hard modal lock (CollisionBlockModal).

Primary action button is completely disabled.

Two resolution pathways are provided:

Resolution Pathway 1: Click "Reassign Lead to Another Rep" to preserve persona purity.

Resolution Pathway 2: If the user holds owner or team\_lead permissions, they can check a confirmation box stating "Deliberate secondary brand pitch confirmed" and click "Override \& Proceed". This event is permanently written to the admin audit log.

State Machine B: 48-Hour Inactivity SLA Engine

This state machine runs on continuous 60-second evaluation intervals to maintain sales velocity and prevent lead hoarding.

Initialization: When a lead enters hot\_assigned or in\_negotiation status, an sla\_deadline timestamp is set to current time plus 48 hours.

Timer Decrement: The UI displays a live color-coded badge indicating hours remaining:

Above 24 hours remaining: Green badge.

Between 1 and 24 hours remaining: Amber warning badge.

0 hours remaining: Red flashing breached badge.

Activity Reset Event: If the assigned rep logs an outbound call, sends a tracked email, or conducts an inbound chat session, the system registers the activity and resets the sla\_deadline to 48 hours from the interaction time.

Breach Execution: If the countdown reaches 0 without a qualifying interaction event:

System flips is\_sla\_breached to true.

Lead status remains unchanged, but the record is flagged in red across all views.

System pushes an urgent notification to the Owner and Team Lead dashboards.

The Owner dashboard unlocks a single-click action button: \[ 🔀 Reassign Lead to Next Closer ].

If reassigned, the old rep's ownership is revoked, the new rep's persona is attached, and the 48-hour timer initializes fresh.

State Machine C: Cold Snooze \& Scheduled Re-Engagement

This state machine prevents authors who are mid-draft from being spammed by automated dialers, while ensuring they are not lost.

Rep Trigger: Agent identifies that a lead cannot close immediately (e.g., author says "My manuscript is only at Chapter 6, call me in November").

Mandatory Snooze Input: Rep clicks "Move to Cold / Snooze". A modal appears requiring two mandatory fields:

Selection of cold reason category (Still Drafting / Writing Manuscript, Budget / Seasonal Delay, Unresponsive / No Answer Exhausted, or Disqualified / DNC).

If "Still Drafting" or "Budget Delay" is selected, a target re-engagement date is required, along with a text note documenting current word count progress.

State Transition to Snooze:

Lead status transitions to cold\_snoozed.

Lead is hidden from active daily outbound calling queues.

Any generic bulk marketing blasts targeting this lead are halted.

Scheduled Wake-Up:

The system continually compares current date against snoozed\_until.

When target date arrives, status automatically shifts from cold\_snoozed to cold\_reengagement\_due.

The lead surfaces with a high-priority indicator at the top of the original rep's dashboard with the note: "Scheduled Author Follow-up Due Today: Chapter 6 Check-in".

If the rep fails to touch the lead within 24 hours of wake-up, the lead breaches SLA and escalates to the Owner.

Phase 2: Design Tokens, Layout Systems \& Global Component Hierarchy

1\. Global Styling Tokens \& Color Systems

The visual design system is calibrated for high-density sales floors and reduces eye strain during graveyard shift operations (8 PM to 6 AM PKT).

Base Surface \& Neutral Palette

App Viewport Background (--bg-app): #0b0f19 (Deep Slate Black)

Surface Card Level 1 (--surface-card): #111827 (Dark Navy Slate)

Surface Card Level 2 / Hover (--surface-hover): #1f2937 (Muted Slate)

Border Subtle (--border-subtle): #1f2937 (1px solid divider)

Border Prominent (--border-active): #374151 (Input focus and active card border)

Text High-Contrast (--text-primary): #f9fafb (Headings, primary values)

Text Muted (--text-secondary): #9ca3af (Labels, metadata, timestamps)

Text Faint (--text-tertiary): #6b7280 (Placeholders, inactive tabs)

Intent \& Accent Palettes

Brand Primary Indigo (--color-indigo): #6366f1 (Primary buttons, active persona outline, focus rings)

Brand Secondary Sky (--color-sky): #0ea5e9 (Secondary brand indicator, live visitor links)

Status Positive / Won / Online (--color-emerald): #10b981 (Closed-won deals, verified payments, online agent dot)

Status Warning / SLA Caution (--color-amber): #f59e0b (SLA timer < 24h, away status, pending approval)

Status Critical / Breached / DNC (--color-rose): #ef4444 (Breached SLA, collision warning, DNC status)

Internal Coaching Note / Whisper (--color-whisper): #78350f (Background for supervisor-only private coaching messages)

Typography \& Density Scale

Font Family (Interface): Inter, -apple-system, BlinkMacSystemFont, sans-serif

Font Family (Monospace / Financials / DIDs): JetBrains Mono, monospace

Scale:

Micro (Badge, metadata, live timestamps): 11px / 0.75rem

Body Small (Table cells, chat body, sidebar labels): 13px / 0.8125rem

Body Base (Inputs, email body, primary values): 14px / 0.875rem

Subheading (Card headers, drawer titles): 16px / 1.0rem

Heading (Page titles, primary financial metrics): 20px / 1.25rem

2\. Viewport Scaffolding \& Persistent Layout Shell

The user interface uses a persistent three-zone layout with an anchored bottom dock for concurrent chat management.

Top Navigation Bar Specification

Height: Fixed 56px, bordered bottom (1px solid #1f2937), surface background #111827.

Left Section:

Agency Brand Title: "OmniPublish BPO Cockpit" in bold high-contrast text.

Tenant Pill: "Apex Media Holdings LLC" rendered with a subtle slate pill badge.

Center Section:

Global Brand Scope Switcher (<BrandScopeDropdown/>):

Options: "All Brands (Consolidated)", "Apex Publishing Hub", "Royal Ghostwriters".

Changes all lead tables, radar visitor feeds, and financial metrics to the selected brand scope.

Right Section:

Active Persona Pill Container (<PersonaBadge/>):

Outlined with the active brand's primary color (e.g., #6366f1 for Apex, #0ea5e9 for Royal).

Left side: Persona avatar image.

Middle text: "Mark Davis" (Pseudonym) | mark@apexpublishers.com.

Right text: "DID: +1 (512) 890-3411" in monospace font.

Dropdown arrow: Allows reps with multi-brand access to switch active personas manually.

Real-time Gateway Status Dot:

8px circle in #10b981 pulsing softly.

Text: "Gateway 18ms" in micro-scale secondary text.

SLA Breach Alert Bell:

Bell icon with red numerical pill badge (2).

Clicking triggers a slide-down card showing leads that have crossed the 48-hour inactivity threshold.

Real Staff Profile Avatar:

Displays "Ali Khan (Rep)" with quick sign-out and theme preferences.

Left Sidebar Navigation Rail Specification

Width: Collapsible between 64px (icon only) and 240px (expanded with labels).

Surface: #0b0f19, right border #1f2937.

Navigation Links:

Visitor Live Radar: Target icon, label "Live Radar", right pill badge showing active visitors count (3). Route: /radar.

Lead Pipeline: Users icon, label "Leads Directory", sub-badges for Hot and Breached. Route: /leads.

Universal Inboxes: Mail icon, label "Inboxes", unread counter (4). Route: /inboxes.

Campaigns \& Drips: Send icon, label "Campaigns", status indicator. Route: /campaigns.

Creative Asset Vault: Folder icon, label "Asset Vault", media count. Route: /assets.

Executive Cockpit (Role Guarded: Owner/Team Lead): Shield icon, label "Executive Audit". Route: /admin/audit.

Bottom Persistent Chat Dock Specification

Height: Fixed 44px when minimized, expands to 480px height popover tray when active.

Placement: Fixed bottom right, z-index 50.

Layout:

Horizontal deck of minimized chat tabs representing active website visitors.

Tab Item 1: Green online dot + "Johnathan S. (Austin, TX) - Apex" + "4m on site".

Tab Item 2: Amber typing dot + "Visitor #9920 (Miami, FL) - Royal" + animated pencil icon indicating live keystroke in progress.

Click Behavior: Clicking a tab expands an anchored 380px-wide chat panel directly over the current workspace, allowing the rep to reply without losing their active page state.

3\. Component Hierarchy Tree \& Props Specification

Shared Atomic Components (/components/shared/)

Component: <PersonaBadge/>

Purpose: Provides unambiguous visual confirmation of which pseudonym and DID number the seller is currently acting under.

Props:

brandName: string

brandColor: string

pseudonym: string

brandEmail: string

phoneDid: string

avatarUrl: string

onSwitchPersona?: () => void

States: Standard state, Hover state with brand switcher caret, Warning state (flashes amber when viewing a lead assigned to a different brand).

Component: <SLAProgressRing/>

Purpose: Circular or linear visual countdown representing time remaining in the 48-hour SLA window.

Props:

hoursRemaining: number

isBreached: boolean

size?: "sm" | "md" | "lg"

Visual Logic:

hoursRemaining > 24: Green stroke (#10b981), full ring.

hoursRemaining <= 24 \&\& hoursRemaining > 0: Amber stroke (#f59e0b), ring partially depleted.

isBreached === true: Red stroke (#ef4444), pulsing exclamation icon inside.

Component: <MaskedField/>

Purpose: Protects client phone numbers and email addresses from being stolen or exported by sales reps.

Props:

rawValue: string

fieldType: "phone" | "email"

canReveal: boolean

onRevealAttempt?: () => void

Rendering:

Phone renders as: +1 (512) \*\*\*-4921

Email renders as: j.smith\*\*\*@me.com

Eye icon next to field: If canReveal is false, clicking triggers a toast: "Action logged: Contact information reveal requested for audit."

Radar \& Real-Time Components (/components/radar/)

Component: <VisitorRadarTable/>

Purpose: Displays live website traffic in a high-density, real-time table.

Props:

visitors: VisitorSession\[]

onServeChat: (visitorUuid: string) => void

onViewRoute: (visitorUuid: string) => void

Columns Rendered: Status badge, Geolocation flag \& city, Current path link, Referral UTM tag, Dwell time, Keystroke preview box, Action button cluster.

Component: <KeystrokePreviewBox/>

Purpose: Displays visitor text drafts before they press send.

Props:

currentDraftText: string

isTyping: boolean

Rendering: Muted monospace box with an animated cursor indicator. Shows live character changes pushed from the client-side socket layer.

Component: <ChatTransferModal/>

Purpose: Enables warm or cold live chat handovers between floor agents.

Props:

isOpen: boolean

onClose: () => void

activeBrandId: string

eligibleAgents: UserPersonaPair\[]

onConfirmTransfer: (targetAgentId: string, internalNote: string) => void

Internal Form Controls:

Agent selection dropdown (filtered to active brand only).

Presence indicator next to each agent name (Online, Busy, Away).

Textarea for "Private Handover Note".

Confirmation button that preserves the active chat transcript for the receiving agent.

Lead Management \& Dossier Components (/components/leads/)

Component: <LeadDossierCard/>

Purpose: Left-column profile card displaying all core author deal parameters.

Props:

lead: Lead

onUpdateStatus: (newStatus: string) => void

onOpenContractDrawer: () => void

onOpenPaymentModal: () => void

onOpenColdSnoozeModal: () => void

Sections:

Identity block (Name, Masked Phone, Masked Email, Location).

Brand \& Persona assignment container.

Deal metrics inputs (Contract Value, Deposit Required, Target Word Count).

Pipeline status selector dropdown.

Quick action button group (Generate Contract, Issue Pay Link, Snooze Lead).

Component: <AISummaryCard/>

Purpose: Renders parsed chat summaries, word counts, budgets, and author objections at the top of the activity feed.

Props:

summaryBullets: string\[]

blockers: string\[]

recommendedUpsell?: string

timestamp: string

Rendering: Slate card with a subtle indigo header badge (🤖 AI Interaction Digest), 4 bullet points, tags for manuscript attributes, and an upsell suggestion box.

Component: <ActivityTimelineFeed/>

Purpose: Chronological feed tracking emails, contracts, chat transcripts, and status shifts.

Props:

events: TimelineEvent\[]

onExpandRawTranscript: (eventId: string) => void

Event Card Types:

Document Opened: Blue icon with IP address and geolocation of the recipient.

Chat Transcript: Message icon with preview of exchange and toggle to expand raw text.

Payment Logged: Emerald icon displaying Stripe transaction ID and verified dollar amount.

Component: <ColdSnoozeModal/>

Purpose: Enforces scheduled re-engagement dates and drafting stage notes before a lead can be moved to cold status.

Props:

isOpen: boolean

onClose: () => void

onSubmitSnooze: (reason: string, reengageDate: string, notes: string) => void

Form Inputs:

Mandatory reason dropdown (Still Drafting, Budget Timing, Unresponsive, DNC).

Quick date chips (+2 Weeks, +1 Month, +3 Months, Custom Date).

Required text input for "Current Manuscript Status" (e.g., word count completed).

Document \& Commercial Components (/components/documents/)

Component: <ContractDrawer/>

Purpose: Slide-out right panel compiling branded legal agreements without manual Word or PDF editing.

Props:

isOpen: boolean

onClose: () => void

lead: Lead

brand: Brand

persona: Persona

onGenerateAndSend: (contractPayload: ContractPayload) => void

Panels:

Left controls: Document checklist (NDA, Service Agreement, Addendums), Scope checkboxes (Editing, Formatting, Cover, Distribution), Pricing fields.

Right preview: Live iframe/canvas rendering a clean PDF agreement with brand logo, legal entity header, injected deal terms, and pre-stamped persona signature.

Component: <PaymentLinkModal/>

Purpose: In-app Stripe link generation with price-floor discount guardrails.

Props:

isOpen: boolean

onClose: () => void

lead: Lead

brand: Brand

onSubmitPaymentLink: (amount: number, installmentType: string) => void

Interactive Behavior:

Pre-fills package tier and allows selection between Full Payment and Split Installment.

Evaluates entered deposit against the configured floor limit (e.g., minimum $800).

If value meets or exceeds floor: Renders green checkmark and "Generate Hosted Stripe Link" button.

If value is below floor: Replaces primary button with amber "Submit Exception Request to Owner" button.

Component: <CollisionBlockModal/>

Purpose: Blocks reps from cross-pitching a customer under conflicting personas across sister brands.

Props:

isOpen: boolean

leadName: string

priorBrandName: string

priorPersonaName: string

currentBrandName: string

currentPersonaName: string

onReassignLead: () => void

onConfirmOverride: () => void

UI Controls:

Red warning banner explaining the identity collision risk.

Primary button: "Reassign to Available Rep" (Default).

Secondary override checkbox: "I confirm this is a deliberate secondary brand pitch".

Override action button (enabled only when checkbox is checked).

Asset \& Campaign Components (/components/assets/ \& /components/campaigns/)

Component: <AssetDispatchCard/>

Purpose: Shows a watermarked portfolio sample with 1-click injection into live chats or emails.

Props:

asset: WorkSample

onInsertIntoChat: (assetUrl: string) => void

onCopyShareableLink: (assetUrl: string) => void

Card Types:

Image sample (Cover art with translucent brand watermark overlay).

PDF sample (Manuscript proof thumbnail with page count badge).

Audio sample (30-second ACX narrator sample with inline play/pause scrubber).

Component: <CampaignPreviewDrawer/>

Purpose: Displays the 3-tier fallback matrix for personalized cold email sequences.

Props:

isOpen: boolean

onClose: () => void

sampleLeads: Lead\[]

templateBody: string

Table Columns Rendered:

Recipient Name \& Status.

Detected Context Tier (Tier 1 AI History, Tier 2 Genre Tag, Tier 3 Safe Default).

Rendered First Sentence (Live preview of how the AI personalized that specific author's opening line).

Actions (Launch Sequence, Adjust Prompt Instructions).



Phase 3: Screen-by-Screen Layouts, Interaction Models \& View Specifications

1\. View: Real-Time Visitor Radar \& Live Chat Console (/radar)

Purpose \& Operator Role

The primary command screen for front-line closers and floor managers during peak US traffic hours (8:00 PM – 4:00 AM PKT). It surfaces inbound website traffic, streams live keystrokes before submission, enables one-click conversation claims, and provides frictionless handovers between reps while preserving brand personas.

Page Layout \& Structural Breakdown

Top Control \& Floor Metrics Bar

Brand Context Filter Tabs: Text tabs allowing quick switching between All Brands, Apex Publishing Hub, and Royal Ghostwriters.

Search Input: A text input with a search icon: "Filter by IP, City, or URL Path...".

Floor Velocity Indicators:

Metric 1: Online Closers (8 Active Reps).

Metric 2: Live Sessions (34 Visitors Browsing).

Metric 3: Unserved Chats (2 Inbound Pending with an amber pulsing badge).

Metric 4: Sound Alert Toggle (Checkbox: \[✓] Audible Chime on Inbound Chat / High-Intent Trigger).

Main Visitor Stream Table

High-density table updating dynamically via simulated real-time events.

Column 1: Status Pill

🔴 In-Chat: Actively being served by a sales rep.

🟡 Typing Draft: Visitor has text in their chat box but has not pressed Enter.

⚪ Idle Browsing: Visitor navigating landing pages without active chat.

Column 2: Visitor IP, Geolocation \& Local Time

Flag icon + City, State, Country code (e.g., 🇺🇸 Austin, TX).

Monospace local time display (e.g., 1:45 PM CDT) to allow reps to calibrate their greetings to morning, afternoon, or evening.

Column 3: Current Page URL \& Journey Depth

Hyperlinked path badge (e.g., /pricing#ghostwriting-tier).

Session depth pill (e.g., 3 pages viewed).

Column 4: Referral Source \& Campaign UTM

Clean badge displaying traffic attribution (e.g., Google CPC: "memoir ghostwriters" or Meta Ad: "Childrens Book Art").

Column 5: Time on Site

Monospace live counter incrementing every second (e.g., 4m 12s).

Column 6: Live Keystroke Sneak Peek

An expanding text container showing the visitor's live uncommitted keystrokes in real time (e.g., "and does it include copyright reg...").

Column 7: Primary Action Cluster

Button \[ Claim \& Serve ]: If chat is unassigned, clicking attaches the active rep's persona, opens the bottom workspace, and notifies the floor that the session is locked.

Button \[ View Path ]: Opens a mini-modal displaying the visitor's complete clickstream (Home  Reviews  Pricing).

Bottom Chat Workspace (Expands when a session is claimed)

A split workspace docked at the bottom of the screen (height: 420px), divided into two functional panels:

Left Panel: Visitor Intelligence \& Conversion (Width: 320px)

Device Token: Displays persistent visitor\_uuid or resolved author name if returning.

Conversion CTA: Prominent button \[ ➕ Convert Visitor to Hot Lead ]. Clicking extracts the visitor's session history, pre-fills a new lead record, and routes to /leads/\[id].

Brand Persona In Use: Clear label confirming: "You are chatting as Mark Davis (Apex Publishing Hub)".

Persona Collision Check: Green checkmark badge confirming "Clean Identity: No cross-brand records for this device".

Right Panel: Conversational Engine \& Composer (Flex Grow)

Message History Container:

Visitor messages on the left in dark slate bubbles.

Rep persona messages on the right in brand-colored indigo bubbles.

Supervisor Whisper Messages: Distinct yellow/amber background boxes labeled: "Internal Whisper from Team Lead Bilal: Push for the 50k word package, don't drop below $2k." (Completely hidden from the visitor).

Action Toolbar (Above input):

Button \[ / Canned Macros ]: Opens a quick-select menu for pre-approved responses (e.g., /pricing-tier, /nda-promise, /turnaround-faq).

Button \[ 📎 Send Work Sample ]: Opens the modal to select watermarked covers, formatting proofs, or audio reels.

Button \[ 📄 Send Fast NDA ]: Immediately pushes a 1-click mutual NDA link directly into the chat thread.

Button \[ 🔀 Transfer Chat ]: Opens the <ChatTransferModal/>.

Input Composer: Textarea supporting multiline text with a prominent \[ Send Message ] button.

Modal: Chat Handover Engine (<ChatTransferModal/>)

Header: "Transfer Live Chat Session"

Target Rep Selector: Dropdown listing only agents currently online AND assigned an active persona under the current brand. Shows their current capacity (e.g., Zain Malik (Sarah Vance) - 2/3 active chats).

Department Routing Option: Radio option to route to Next Available Closer or Team Lead Escalation.

Internal Handover Note Input: Mandatory textarea: "Add private context for receiving rep..." (e.g., "Author wants 40k memoir. Budget around $2,500. Needs reassurance on Amazon distribution rights.").

Footer Actions: Button \[ Cancel ] and Primary Button \[ Complete Transfer ]. Upon confirmation, Agent A is detached, Agent B receives a priority audio chime, and the customer experiences zero interruption.

2\. View: Lead Intelligence Dossier, Timeline \& Communications (/leads/\[id])

Purpose \& Operator Role

The central production screen where sales reps manage active negotiations, conduct two-way brand-locked email communications, review AI-synthesized chat digests, generate legal agreements, and issue Stripe payment links.

3-Column Layout Architecture

Column 1: Client Dossier \& Deal Mechanics (Fixed Width: 320px)

Author Identity Card:

Full Name: Displayed prominently (e.g., "Johnathan Smith").

Masked Contact Data:

Phone: +1 (512) \*\*\*-4921 with an unmask icon button (restricted by permission).

Email: j.smith\*\*\*@icloud.com.

Geolocation: Flag icon + Austin, Texas, United States.

Lead Source: Google CPC - Campaign: US\_Fantasy\_Search.

Brand \& Persona Alignment Box:

Brand Container: Apex Publishing Hub logo + title.

Assigned Seller (Internal): Ali Khan.

Active Persona (Public): Mark Davis (Senior Acquisitions Director).

Outbound Phone Line: +1 (512) 890-3411.

Deal Financials \& Scope Form:

Field 1: Total Contract Value (Input: $2,400.00).

Field 2: Upfront Deposit Required (Input: $1,200.00).

Field 3: Target Word Count (Input: 52,000).

Field 4: Genre / Sub-genre (Dropdown: Epic Fantasy).

Pipeline Status Control:

Status Dropdown: Hot Assigned, In Negotiation, Cold Snoozed, Closed-Won, Dead / DNC.

Primary Quick Action Stack:

Button \[ 📄 Generate Dynamic Contract ]: Opens the slide-over document drawer.

Button \[ 💳 Issue Governed Payment Link ]: Opens the Stripe link generator modal.

Button \[ ⏸️ Move to Cold / Snooze ]: Opens the mandatory snooze date picker.

Button \[ 🚨 Report Identity Collision ]: Flags lead for managerial review.

Column 2: Chronological Activity Timeline \& AI Parser (Flex Grow)

Top Component: AI Interaction Digest (<AISummaryCard/>)

Container with subtle indigo border and AI icon header: 🤖 AI Interaction Digest - Today, 2:15 PM PKT.

Key Summary Bullet Points:

Bullet 1: Manuscript is a 52,000-word Epic Fantasy draft (Book 1 of an intended trilogy).

Bullet 2: Prospect had a negative past experience with a vanity press ($4,000 spent with zero formatting or distribution delivery).

Bullet 3: Budget target is firmly around $2,500; receptive to a 50% split installment.

Bullet 4: Key decision hurdle: Needs proof of custom typography and cover illustration ownership.

Extracted Entity Badges: #FantasyTrilogy #52kWords #VanityPressRefugee #TargetBudget2.5k.

Timeline Activity Feed:

Event Type: Document Opened (Timestamp: 15 minutes ago)

Icon: Blue file icon.

Text: "Client opened 'Apex\_Publishing\_Service\_Agreement.pdf' from IP 172.56.21.89 (Austin, TX)."

Event Type: Inbound Chat Transcript (Timestamp: 2 hours ago)

Icon: Purple message icon.

Header: "Website Live Chat Session via Apex Publishing (Agent: Mark Davis)".

Collapsible Tray: \[ Click to expand full raw transcript (24 messages) ▾ ].

Event Type: Inbound PPC Ingestion (Timestamp: Yesterday, 11:30 PM PKT)

Icon: Slate database icon.

Details: Form submission captured from landing page /pricing#fantasy.

Manual Interaction Logger:

Textarea at bottom of feed: "Paste external chat transcript, WhatsApp paste, or raw phone call notes here...".

Action Button \[ 🪄 Parse with AI \& Append to Timeline ]: Extracts word count, objections, and budget automatically, formatting them into clean bullet points.

Column 3: Brand-Locked Conversational Workspace (Fixed Width: 440px)

Mode Tabs: \[ ✉️ Two-Way Email ], \[ 📝 Internal Team Notes ], \[ ⚡ SMS Outreach ].

Email Composer Interface:

"From" Header: Locked to mark@apexpublishers.com with a padlock icon (prevents accidental personal or sister-brand email leakage).

"To" Header: Pre-populated with author's email address.

Subject Line: Text input with support for inline placeholders.

Rich-Text Formatting Toolbar: Bold, Italic, Bulleted List, Numbered List, Insert Hyperlink, and \[ { } Merge Tags ] dropdown ({{lead.first\_name}}, {{deal.word\_count}}, {{payment\_link}}).

Body Editor: Textarea pre-loaded with approved template body.

Digital Signature Block: Uneditable rendered HTML card at footer displaying Mark Davis's brand signature, logo, and virtual phone number.

Bottom Action Bar:

Button \[ 📎 Insert Work Sample ]: Pulls verified asset link directly into text.

Button \[ 📄 Attach Generated Contract ]: Attaches latest compiled PDF.

Primary Button \[ 🚀 Send Tracked Email ]: Fires email via sync API and logs delivery event to Column 2.

3\. Flyout Drawer: Dynamic Contract Compiler (<ContractDrawer/>)

Purpose \& Operator Role

Enables a closer to generate, preview, sign, and issue binding publishing agreements, NDAs, or project addendums in under 60 seconds without manual Canva or Microsoft Word edits.

Visual Layout \& Form Breakdown

A full-height slide-over drawer emerging from the right edge of the screen (Width: 740px).

Left Controls Pane (Width: 320px)

Step 1: Document Package Selection

Checkbox: \[✓] Mutual Non-Disclosure Agreement (Mutual NDA)

Checkbox: \[✓] Master Service \& Publishing Agreement

Checkbox: \[ ] ACX Audio Narration \& Production Addendum

Step 2: Manuscript \& Scope Parameters

Input: Working Book Title (e.g., "The Chronicles of Eldoria").

Input: Verified Word Count (e.g., 52,000).

Scope Checkbox Matrix:

\[✓] Developmental \& Copy Editing

\[✓] Custom Hardback Jacket \& Ebook Cover Art

\[✓] Interior Typesetting \& Custom Drop-Caps (EPUB + Print PDF)

\[✓] Amazon KDP Account Setup \& Distribution Rights Assignment

\[ ] 100% Rights Assignment to Author Upon Final Payment

Step 3: Commercial Terms

Input: Total Contract Valuation in USD (e.g., $2,400.00).

Input: Initial Retainer / Deposit in USD (e.g., $1,200.00).

Input: Production Turnaround Window (e.g., 4 Calendar Weeks).

Step 4: Seller Signature Injection

Checkbox: \[✓] Stamp Persona Digital Signature Automatically.

Preview: Renders Mark Davis's signature image asset above date stamp.

Right Live PDF Preview Pane (Width: 420px)

Renders a simulated 8.5x11 white document container with high-fidelity typography:

Header: High-resolution Apex Publishing Hub logo on left; corporate legal entity text ("Apex Media Publishing LLC, Delaware, USA") on right.

Document Title: "MASTER SERVICE \& PUBLISHING AGREEMENT - DEAL #AP-9042".

Parties Clause: Explicitly names the client ("Johnathan Smith") and the company.

Dynamic Scope Section: Converts the left pane's checkboxes into clean, legal bullet points.

Payment Schedule Table: Clean 2-row table displaying Milestone 1 (50% Upfront Retainer) and Milestone 2 (50% Upon Final Manuscript Approval).

Execution \& Signatures: Left side pre-stamped with the representative's signature PNG and title; right side left with a clean digital signing line for the client.

Drawer Footer Actions

Button \[ Cancel ]: Closes drawer without persisting.

Button \[ 💾 Download Offline PDF ]: Exports compiled PDF for manual backup.

Primary Button \[ 🚀 Compile \& Send Secure Review Link ]: Creates a unique hash URL (\[contracts.apexpublishers.com/sign/ap-9042-xyz](https://contracts.apexpublishers.com/sign/ap-9042-xyz)), injects it into an email draft, and records the event in the lead timeline.

4\. Modal: Governed Payment Link Generator (<PaymentLinkModal/>)

Purpose \& Operator Role

Gives sales reps self-service billing capabilities connected directly to corporate Stripe merchant accounts, while enforcing strict pricing floor guardrails to prevent unauthorized discounts.

Modal Specifications \& Interactive States

Centrally positioned dialog (Width: 520px).

Header: "Generate Governed Checkout Link"

Merchant Routing Indicator: Read-only pill badge displaying: Stripe US Account: Apex Media Holdings LLC (USD).

Package Selection: Dropdown menu offering preset packages:

Full Book Production \& Distribution ($2,400.00 Standard)

Editing \& Interior Formatting ($1,200.00 Standard)

Custom Cover Illustration Package ($800.00 Standard)

Custom Deal Amount

Payment Structure Selection:

Radio Option A: Full Balance Upfront ($2,400.00)

Radio Option B: 50/50 Split Installment ($1,200.00 Deposit)

Radio Option C: 3-Stage Milestone Plan ($800.00 / $800.00 / $800.00)

Deposit Amount Input Field: Numerical currency input allowing manual adjustment (e.g., $ 1,200.00).

Pricing Floor Compliance Engine:

Approved State (Deposit $\\ge \\$800.00$):

Displays a green status banner: "Pricing Valid: Transaction is within approved representative discretion limits."

Button \[ 🔗 Generate \& Copy Hosted Stripe Link ] is active.

Button \[ ✉️ Inject into Email Composer ] is active.

Floor Breach State (Deposit $< \\$800.00$):

Trigger: Rep enters $600.00.

System displays an amber warning banner: "Price Floor Breach: Deposit is below minimum authorization threshold ($800.00). Requires Manager Approval."

The primary button automatically transforms into: \[ 🛡️ Submit Exception Request to Floor Manager ].

Input textarea appears: "Justification for discount..." (e.g., "Client will sign 3-book contract if first deposit is discounted").

5\. Modal: Cold Snooze \& Scheduled Re-Engagement (<ColdSnoozeModal/>)

Purpose \& Operator Role

Enforces disciplined sales floor pipeline hygiene. Eliminates lead hoarding while protecting author drafting schedules by removing snoozed prospects from daily active outbound queues until their target milestone date.

Modal Specifications \& Form Controls

Centrally positioned dialog (Width: 480px).

Header: "Move Lead to Cold Snooze Pool"

Mandatory Reason Selector: Dropdown menu:

Still Drafting / Writing Manuscript

Budget / Seasonal Delay

Unresponsive / No Answer (Exhausted Outreach)

Competitor Hired / Disqualified

Dynamic Conditional Section (Appears if "Still Drafting" or "Budget" selected):

Subheading: "Scheduled Author Re-Engagement"

Quick Date Preset Chips:

\[ +2 Weeks ]

\[ +1 Month ]

\[ +3 Months ]

\[ Custom Calendar Picker ]

Target Wake-Up Date Field: Displays selected date (e.g., November 15, 2026).

Mandatory Progress Note: Textarea: "Document current manuscript progress..." (e.g., "Author is currently writing Chapter 8. Anticipates hitting 40,000 words by mid-November. Do not call before Nov 15.").

State Behavior on Confirmation:

Lead status transitions to cold\_snoozed.

Lead is hidden from the daily calling queues of all floor reps.

System sets a wake-up trigger for 12:01 AM on the specified date, which moves the lead to cold\_reengagement\_due and assigns a high-priority follow-up task to the original rep.

Modal Actions: Button \[ Cancel ] and Primary Button \[ ❄️ Confirm \& Move to Cold Pool ].

6\. Modal: Cross-Brand Identity Collision Guard (<CollisionBlockModal/>)

Purpose \& Operator Role

A critical operational safety net that prevents reps from blowing their cover or revealing sister agency brands when pitching a prospect who previously interacted with another company property.

Modal Specifications \& Interactive States

Centrally positioned high-alert dialog (Width: 540px) bordered in rose/red.

Alert Header: 🚨 Brand Persona Collision Warning

Conflict Diagnostic Card:

Target Lead: "Claire Dunphy" (+1 (312) 555-0941).

Historical Record: "Prospect was pitched 4 months ago (June 12, 2026) under sister brand Apex Publishing Hub."

Historical Seller: "Outreach was conducted by Ali Khan using the pseudonym Mark Davis."

Current Attempt: "You are currently attempting outreach under Royal Ghostwriters using the pseudonym David Miller."

Operational Risk Statement:

Clear explanatory warning: "Contacting this client under a second persona by the same sales representative introduces high risk of voice/identity recognition and brand exposure."

Action Pathways:

Option A (Safe Default): Button \[ 🔀 Reassign Lead to Another Rep ]. Automatically strips Ali Khan from the lead and reallocates it to an unassociated closer (e.g., Zain Malik) under Royal Ghostwriters.

Option B (Governed Manager Override):

Checkbox: \[ ] I certify that this is an intentional secondary pitch and voice divergence protocols will be observed.

Action Button \[ ⚠️ Override \& Proceed with Outreach ] remains disabled until the checkbox is explicitly checked and user permissions verify team\_lead or owner status.

Every override event is permanently written to the admin compliance log with an immutable timestamp.

7\. View: Centralized Creative Asset Vault (/assets)

Purpose \& Operator Role

Enables sales reps to browse, preview, and dispatch watermarked portfolio assets (cover designs, formatted interior PDFs, audiobook samples) into active chats and emails in seconds.

Page Layout \& Interaction Model

Top Filter \& Search Bar

Brand Filter Selector: Dropdown menu: Apex Publishing Hub vs. Royal Ghostwriters.

Niche Category Pills: \[ All Niches ], \[ Epic Fantasy ], \[ Business Memoir ], \[ Children's Art ], \[ Interior Layouts ], \[ Audiobooks ].

Media Type Toggles: Segmented buttons: Images, PDF Documents, Audio Narration.

Keyword Search Input: "Search assets by artist, narrator accent, or keyword...".

Asset Grid (4-Column Dense Card Display)

Card Type 1: Book Cover Art (Visual Sample)

High-resolution cover artwork thumbnail.

Watermark Overlay: Translucent brand watermark stamped diagonally across image.

Title: "Dragon Realms - Hardback Jacket".

Format Tag: 3D Mockup \& Jacket Spread.

Actions: Button \[ 👁️ Fullscreen Preview ] and Primary Button \[ 💬 Send to Active Chat ].

Card Type 2: Interior Typesetting Proof (PDF Sample)

Document thumbnail showing custom drop-caps and margin layout.

Page Badge: 6x9 Trade Paperback • 12 Page Proof.

Title: "Memoir Custom Drop-Caps Layout Spec".

Actions: Button \[ 👁️ View PDF ] and Button \[ 📋 Copy Trackable Client Link ].

Card Type 3: Audiobook Narration Reel (Audio Sample)

Waveform graphic container with inline HTML5 audio controls.

Metadata: Narrator Name: "James B." | Accent: British RP Male | Tone: Mystery / Thriller.

Track Duration: 0:35 seconds (ACX Mastered).

Actions: Play/Pause button and Primary Button \[ 💬 Send to Active Chat ].

8\. View: Automated Campaigns \& AI Fallback Engine (/campaigns)

Purpose \& Operator Role

Enables campaign managers to set up automated outbound email sequences that personalize each email based on past chat transcripts and author notes, while maintaining safe universal defaults.

Page Layout \& Step-by-Step Builder

Sequence Setup \& Audience Segmentation

Campaign Name Input: "Q4 Holiday Manuscript Re-Engagement Sequence".

Brand Sender Lock: Dropdown locked to Apex Publishing Hub - Mark Davis (mark@apexpublishers.com).

Audience Selection Filters:

Status Filter: \[✓] cold\_snoozed \[✓] unassigned

Word Count Filter: Minimum 30,000 words.

Estimated Recipient Count: Live calculation badge (142 Authors Qualified).

Dynamic Template Editor

Subject Line Input: Quick question about your manuscript, {{lead.first\_name | "there"}}

Body Editor with Dynamic Variable Blocks:

Rich editor supporting text and variable pills:

Hi {{lead.first\_name | "there"}},

\[ 🪄 {{ai\_context\_opener}} ] (Highlighted in purple).

We are opening up 5 dedicated interior typesetting and cover design slots for {{lead.genre | "authors"}} this month.

Since you were aiming to publish before the holidays, I wanted to see if your draft is ready for formatting review?

Best regards,

Mark Davis | Apex Publishing Hub

AI 3-Tier Fallback Rules Drawer

Configuration Panel for {{ai\_context\_opener}}:

Tier 1: Deep History \& Chat Digest:

Condition: Lead has past chat transcripts, call notes, or an AI summary.

LLM Directive: Reads latest interaction note and generates 1 friendly sentence referencing manuscript details (e.g., "I was thinking about our chat regarding your fantasy draft—hope you pushed past Chapter 8!").

Tier 2: Structured Attribute Injection:

Condition: No past chat history, but genre or word\_count exists.

Directive: Crafts sentence based on structured attributes (e.g., "Hope your 50k-word manuscript writing is progressing smoothly!").

Tier 3: Safe Universal Default:

Condition: Raw lead record (only name and email exist).

Directive: Smoothly renders universal sentence: "Hope your book project is coming along nicely."

Pre-Send Verification Matrix (<CampaignPreviewDrawer/>)

Trigger: Manager clicks \[ 👁️ Preview 10 Random Leads ].

Side-Over Drawer Displaying 10 Live Test Cases:

Column 1: Recipient Name \& Status (e.g., "Johnathan Smith - Fantasy").

Column 2: Resolved Fallback Tier (Badge: Tier 1: Deep History).

Column 3: Full Rendered Opening Line: "I was thinking about our chat regarding your fantasy draft—hope you were able to push through Chapter 12!"

Column 4: Validation Status (Green checkmark: No Missing Variables).

Execution Bar: Button \[ Adjust Prompt Directives ] and Primary Button \[ 🚀 Launch Outbound Sequence ].

9\. View: Zendesk-Style Proactive Trigger Builder (/radar/triggers)

Purpose \& Operator Role

Configures behavioral automated triggers that pop open website chat prompts when high-intent visitors meet specific browsing criteria.

Page Layout \& Rule Configuration

Trigger Overview Table

Table of active rules: Rule Name, Target URL, Dwell Time Threshold, Fired Counter (Last 24h), Conversion Rate, Active Toggle.

Preset Rule 1: "High-Intent Pricing Lurker" (Fired: 42 times, Converted: 8 leads).

Preset Rule 2: "Children's Book Portfolio Visitor" (Fired: 19 times, Converted: 4 leads).

Preset Rule 3: "Exit-Intent Cart Abandonment" (Fired: 61 times, Converted: 7 leads).

Visual Condition \& Action Builder Modal (<TriggerRuleModal/>)

Rule Metadata: Input: Trigger Title (e.g., "High-Intent Pricing Lurker").

Target Brand: Dropdown: Apex Publishing Hub.

"IF" Condition Group (Logical AND):

Condition 1: Metric Time on Page  Operator Greater Than  Value \[ 45 ] seconds.

Condition 2: Metric Current URL Path  Operator Contains  Value \[ /pricing ].

Condition 3: Metric Visitor Chat Status  Operator Equals  Value \[ Idle / No Active Chat ].

"THEN" Action Configuration:

Action Type: Pop Open Web Chat Widget.

Sender Persona: Mark Davis (Senior Acquisitions Director).

Automated Message Body: "Hi there! Do you have a specific manuscript word count in mind, or would you like to see our custom author publishing packages?"

Audible Alert: Checkbox \[✓] Play High-Priority Chime on Rep Dashboard when visitor replies.

Modal Actions: Button \[ Cancel ] and Primary Button \[ Save \& Deploy Trigger ].

10\. View: Executive Command Center \& Floor Audit (/admin/audit)

Purpose \& Operator Role

The Owner and Managing Director's operational cockpit. Provides full financial visibility, monitors floor SLA compliance, flags identity collision overrides, and prevents lead theft.

Page Layout \& Structural Breakdown

Row 1: Executive KPI Tiles

Card 1: Gross Revenue MTD

Value: $ 84,250.00 USD.

Subtext: 🟢 +12% vs previous month target.

Card 2: Untouched Hot Leads

Value: 4 Leads.

Subtext: ⚠️ Inbound > 2 hours without first call.

Card 3: Active SLA Breaches

Value: 2 Reps Overdue.

Subtext: 🚨 Exceeded 48-hour activity window.

Card 4: Floor Conversion Rate

Value: 18.4%.

Subtext: Benchmarked against 15.0% target.

Row 2: SLA Breach Queue \& 1-Click Reassignment

Table listing all deals currently violating the 48-hour contact rule.

Column 1: Lead Details: Lead Name, Target Brand, Stated Budget (e.g., "Marcus Vance • Royal Ghostwriters • $5,000").

Column 2: Assigned Staff (Internal / Public): Hamza Tariq (Acting as David Parker).

Column 3: Overdue Duration: Red badge: 52 Hours Overdue (+4h breach).

Column 4: Last Logged Activity: "Inbound lead form submitted on Oct 24. Zero outbound calls or emails recorded."

Column 5: Management Actions:

Button \[ 🔀 Reassign Lead ]: Opens modal to transfer lead to top-performing closer with one click.

Button \[ 📱 Send WhatsApp Ping to Rep ]: Triggers urgent push alert to staff mobile device.

Row 3: Closed-Won Audit Ledger

Immutable real-time ledger of verified cash collections.

Column 1: Client Name: Customer name (e.g., "Elena Rostova").

Column 2: Brand: Apex Publishing Hub.

Column 3: Public Persona: Mark Davis.

Column 4: Real Staff Member: Ali Khan.

Column 5: Deal Value: Total Contract $2,800.00 | Verified Deposit: $1,400.00.

Column 6: Stripe Transaction ID: Monospace link ch\_3Mkp9284ApexUSD.

Column 7: Timestamp: Today, 6:14 PM PKT.

Data Security Notice (Footer):

Red lock indicator: "Data Exfiltration Safeguard: Direct CSV/Excel downloads are disabled by policy. Transaction records are read-only and restricted to Owner role."

Phase 4: Production Mock Datasets, Event Bus Emulation \& Antigravity Directives

1\. In-Memory Mock Store Architecture (/src/data/mockStore.ts)

To ensure the prototype runs 100% interactively inside Antigravity without an active PostgreSQL instance, all entity datasets are structured as pure JavaScript/TypeScript fixtures. They hydrate the global CRMContext on initial application boot.

2\. Brands \& Persona Fixtures (mockBrands)

TypeScript

export interface Persona {

&#x20; id: string;

&#x20; userId: string;

&#x20; realStaffName: string;

&#x20; pseudonym: string;

&#x20; title: string;

&#x20; brandEmail: string;

&#x20; phoneDid: string;

&#x20; signatureImgUrl: string;

&#x20; isActive: boolean;

}



export interface Brand {

&#x20; id: string;

&#x20; tenantId: string;

&#x20; brandName: string;

&#x20; legalEntityName: string;

&#x20; domain: string;

&#x20; supportEmail: string;

&#x20; primaryColor: string;

&#x20; logoUrl: string;

&#x20; watermarkUrl: string;

&#x20; stripeAccountId: string;

&#x20; personas: Persona\[];

}



export const mockBrands: Brand\[] = \[

&#x20; {

&#x20;   id: "brand-01",

&#x20;   tenantId: "tenant-apex-group",

&#x20;   brandName: "Apex Publishing Hub",

&#x20;   legalEntityName: "Apex Media Holdings LLC",

&#x20;   domain: "apexpublishers.com",

&#x20;   supportEmail: "support@apexpublishers.com",

&#x20;   primaryColor: "#4f46e5", // Indigo Accent

&#x20;   logoUrl: "/assets/brands/apex-logo.svg",

&#x20;   watermarkUrl: "/assets/brands/apex-watermark.png",

&#x20;   stripeAccountId: "acct\_1Nsk9284ApexUS",

&#x20;   personas: \[

&#x20;     {

&#x20;       id: "pers-01",

&#x20;       userId: "usr-ali",

&#x20;       realStaffName: "Ali Khan",

&#x20;       pseudonym: "Mark Davis",

&#x20;       title: "Senior Acquisitions Director",

&#x20;       brandEmail: "mark@apexpublishers.com",

&#x20;       phoneDid: "+1 (512) 890-3411",

&#x20;       signatureImgUrl: "/assets/signatures/mark\_davis\_sig.png",

&#x20;       isActive: true

&#x20;     },

&#x20;     {

&#x20;       id: "pers-02",

&#x20;       userId: "usr-zain",

&#x20;       realStaffName: "Zain Malik",

&#x20;       pseudonym: "Sarah Vance",

&#x20;       title: "Senior Publishing Consultant",

&#x20;       brandEmail: "sarah@apexpublishers.com",

&#x20;       phoneDid: "+1 (512) 890-3412",

&#x20;       signatureImgUrl: "/assets/signatures/sarah\_vance\_sig.png",

&#x20;       isActive: true

&#x20;     }

&#x20;   ]

&#x20; },

&#x20; {

&#x20;   id: "brand-02",

&#x20;   tenantId: "tenant-apex-group",

&#x20;   brandName: "Royal Ghostwriters",

&#x20;   legalEntityName: "Royal Digital Media Inc",

&#x20;   domain: "royalghostwriters.com",

&#x20;   supportEmail: "hello@royalghostwriters.com",

&#x20;   primaryColor: "#0ea5e9", // Sky Blue Accent

&#x20;   logoUrl: "/assets/brands/royal-logo.svg",

&#x20;   watermarkUrl: "/assets/brands/royal-watermark.png",

&#x20;   stripeAccountId: "acct\_1Mkp3911RoyalUS",

&#x20;   personas: \[

&#x20;     {

&#x20;       id: "pers-03",

&#x20;       userId: "usr-ali",

&#x20;       realStaffName: "Ali Khan",

&#x20;       pseudonym: "David Miller",

&#x20;       title: "Executive Story Strategist",

&#x20;       brandEmail: "david@royalghostwriters.com",

&#x20;       phoneDid: "+1 (415) 670-9921",

&#x20;       signatureImgUrl: "/assets/signatures/david\_miller\_sig.png",

&#x20;       isActive: true

&#x20;     },

&#x20;     {

&#x20;       id: "pers-04",

&#x20;       userId: "usr-hamza",

&#x20;       realStaffName: "Hamza Tariq",

&#x20;       pseudonym: "David Parker",

&#x20;       title: "Head of Editorial Solutions",

&#x20;       brandEmail: "parker@royalghostwriters.com",

&#x20;       phoneDid: "+1 (415) 670-9922",

&#x20;       signatureImgUrl: "/assets/signatures/david\_parker\_sig.png",

&#x20;       isActive: true

&#x20;     }

&#x20;   ]

&#x20; }

];



3\. Comprehensive Lead Lifecycle Fixtures (mockLeads)

TypeScript

export interface Lead {

&#x20; id: string;

&#x20; brandId: string;

&#x20; brandName: string;

&#x20; assignedSellerId: string | null;

&#x20; assignedPersonaId: string | null;

&#x20; sellerNameInternal: string | null;

&#x20; sellerPseudonym: string | null;

&#x20; firstName: string;

&#x20; lastName: string;

&#x20; email: string;

&#x20; phone: string;

&#x20; location: string;

&#x20; genre: string;

&#x20; targetWordCount: number;

&#x20; estimatedBudget: number;

&#x20; depositRequired: number;

&#x20; status: "unassigned" | "hot\_assigned" | "in\_negotiation" | "cold\_snoozed" | "cold\_reengagement\_due" | "closed\_won" | "dead\_dnc";

&#x20; sourceChannel: string;

&#x20; slaDeadline: string; // ISO date

&#x20; isSlaBreached: boolean;

&#x20; hoursOverdue?: number;

&#x20; coldReason?: string;

&#x20; snoozedUntil?: string;

&#x20; collisionWarning: boolean;

&#x20; collisionDetails?: {

&#x20;   priorBrand: string;

&#x20;   priorPersona: string;

&#x20;   priorDate: string;

&#x20;   handledBySameAgent: boolean;

&#x20;   note: string;

&#x20; };

&#x20; aiSummary: {

&#x20;   summaryBullets: string\[];

&#x20;   blockers: string\[];

&#x20;   recommendedUpsell?: string;

&#x20; };

}



export const mockLeads: Lead\[] = \[

&#x20; {

&#x20;   id: "LEAD-9042",

&#x20;   brandId: "brand-01",

&#x20;   brandName: "Apex Publishing Hub",

&#x20;   assignedSellerId: "usr-ali",

&#x20;   assignedPersonaId: "pers-01",

&#x20;   sellerNameInternal: "Ali Khan",

&#x20;   sellerPseudonym: "Mark Davis",

&#x20;   firstName: "Johnathan",

&#x20;   lastName: "Smith",

&#x20;   email: "j.smith77@icloud.com",

&#x20;   phone: "+1 (512) 555-4921",

&#x20;   location: "Austin, Texas, United States",

&#x20;   genre: "Epic Fantasy",

&#x20;   targetWordCount: 52000,

&#x20;   estimatedBudget: 2400.00,

&#x20;   depositRequired: 1200.00,

&#x20;   status: "in\_negotiation",

&#x20;   sourceChannel: "Google CPC (Memoir/Fantasy)",

&#x20;   slaDeadline: "2026-10-28T14:00:00Z",

&#x20;   isSlaBreached: false,

&#x20;   collisionWarning: false,

&#x20;   aiSummary: {

&#x20;     summaryBullets: \[

&#x20;       "Has completed a 52,000-word draft for Book 1 of an intended fantasy trilogy.",

&#x20;       "Previously burned by a vanity press ($4,000 lost with zero formatting or distribution delivery).",

&#x20;       "Looking for developmental editing, custom hardback jacket, and Amazon KDP account setup.",

&#x20;       "Ready to place a 50% upfront deposit ($1,200) once NDA and sample cover are approved."

&#x20;     ],

&#x20;     blockers: \[

&#x20;       "Past vanity press trauma",

&#x20;       "Strict 4-week turnaround requirement for holiday launch"

&#x20;     ],

&#x20;     recommendedUpsell: "ACX Audiobook Narration Package ($1,500 add-on)"

&#x20;   }

&#x20; },

&#x20; {

&#x20;   id: "LEAD-9043",

&#x20;   brandId: "brand-02",

&#x20;   brandName: "Royal Ghostwriters",

&#x20;   assignedSellerId: "usr-hamza",

&#x20;   assignedPersonaId: "pers-04",

&#x20;   sellerNameInternal: "Hamza Tariq",

&#x20;   sellerPseudonym: "David Parker",

&#x20;   firstName: "Marcus",

&#x20;   lastName: "Vance",

&#x20;   email: "marcus.vance@techcorp.io",

&#x20;   phone: "+1 (415) 555-8812",

&#x20;   location: "San Francisco, CA, United States",

&#x20;   genre: "Business / Tech Memoir",

&#x20;   targetWordCount: 40000,

&#x20;   estimatedBudget: 5000.00,

&#x20;   depositRequired: 2500.00,

&#x20;   status: "hot\_assigned",

&#x20;   sourceChannel: "Meta Ads (Roofing/Biz Founders)",

&#x20;   slaDeadline: "2026-10-25T10:00:00Z",

&#x20;   isSlaBreached: true,

&#x20;   hoursOverdue: 52,

&#x20;   collisionWarning: false,

&#x20;   aiSummary: {

&#x20;     summaryBullets: \[

&#x20;       "Tech founder seeking full ghostwriting for a 40k business memoir on scaling enterprise SaaS.",

&#x20;       "High willingness to pay; indicated budget of $5k to $8k.",

&#x20;       "Assigned rep failed to log initial touchpoint within 48-hour SLA window.",

&#x20;       "Immediate managerial reassignment recommended."

&#x20;     ],

&#x20;     blockers: \[

&#x20;       "Extremely busy schedule",

&#x20;       "Demands ghostwriter with past Wall Street Journal or Forbes portfolio credits"

&#x20;     ]

&#x20;   }

&#x20; },

&#x20; {

&#x20;   id: "LEAD-9044",

&#x20;   brandId: "brand-02",

&#x20;   brandName: "Royal Ghostwriters",

&#x20;   assignedSellerId: "usr-ali",

&#x20;   assignedPersonaId: "pers-03",

&#x20;   sellerNameInternal: "Ali Khan",

&#x20;   sellerPseudonym: "David Miller",

&#x20;   firstName: "Claire",

&#x20;   lastName: "Dunphy",

&#x20;   email: "claire.d@outlook.com",

&#x20;   phone: "+1 (312) 555-0941",

&#x20;   location: "Chicago, Illinois, United States",

&#x20;   genre: "Self-Help / Real Estate",

&#x20;   targetWordCount: 35000,

&#x20;   estimatedBudget: 1800.00,

&#x20;   depositRequired: 900.00,

&#x20;   status: "hot\_assigned",

&#x20;   sourceChannel: "Direct Inbound Live Chat",

&#x20;   slaDeadline: "2026-10-27T18:00:00Z",

&#x20;   isSlaBreached: false,

&#x20;   collisionWarning: true,

&#x20;   collisionDetails: {

&#x20;     priorBrand: "Apex Publishing Hub",

&#x20;     priorPersona: "Mark Davis",

&#x20;     priorDate: "2026-06-12",

&#x20;     handledBySameAgent: true,

&#x20;     note: "Prospect was pitched 4 months ago under Apex Publishing Hub by Ali Khan using the pseudonym Mark Davis. Rep Ali is attempting a secondary pitch under Royal Ghostwriters as David Miller."

&#x20;   },

&#x20;   aiSummary: {

&#x20;     summaryBullets: \[

&#x20;       "Inbound live chat inquiry asking for 35k self-help formatting and cover art.",

&#x20;       "Cross-brand collision detected against existing phone and email records.",

&#x20;       "Voice divergence protocol required or lead must be transferred to preserve persona integrity."

&#x20;     ],

&#x20;     blockers: \[

&#x20;       "Price sensitivity",

&#x20;       "Wants sample chapter formatting before committing"

&#x20;     ]

&#x20;   }

&#x20; },

&#x20; {

&#x20;   id: "LEAD-9045",

&#x20;   brandId: "brand-01",

&#x20;   brandName: "Apex Publishing Hub",

&#x20;   assignedSellerId: null,

&#x20;   assignedPersonaId: null,

&#x20;   sellerNameInternal: null,

&#x20;   sellerPseudonym: null,

&#x20;   firstName: "Arthur",

&#x20;   lastName: "Pendleton",

&#x20;   email: "arthur.pend@gmail.com",

&#x20;   phone: "+1 (615) 555-7732",

&#x20;   location: "Nashville, TN, United States",

&#x20;   genre: "Historical Fiction",

&#x20;   targetWordCount: 70000,

&#x20;   estimatedBudget: 3200.00,

&#x20;   depositRequired: 1600.00,

&#x20;   status: "cold\_snoozed",

&#x20;   sourceChannel: "Organic Direct Search",

&#x20;   slaDeadline: "2026-11-15T00:00:00Z",

&#x20;   isSlaBreached: false,

&#x20;   coldReason: "Still Drafting Manuscript",

&#x20;   snoozedUntil: "2026-11-15T00:00:00Z",

&#x20;   collisionWarning: false,

&#x20;   aiSummary: {

&#x20;     summaryBullets: \[

&#x20;       "Author has completed 25,000 words out of an estimated 70,000 words.",

&#x20;       "Explicitly requested to hold all outbound calls until mid-November when Chapter 10 is finished.",

&#x20;       "Lead locked in snooze pool; automatically hidden from daily outbound calling queues."

&#x20;     ],

&#x20;     blockers: \[

&#x20;       "Unfinished manuscript",

&#x20;       "Will not consider production until first draft is complete"

&#x20;     ]

&#x20;   }

&#x20; }

];



4\. Real-Time Radar Stream Fixtures (mockRadarVisitors)

TypeScript

export interface RadarVisitor {

&#x20; visitorUuid: string;

&#x20; status: "in\_chat" | "typing\_unserved" | "idle";

&#x20; geo: {

&#x20;   country: string;

&#x20;   flag: string;

&#x20;   city: string;

&#x20;   region: string;

&#x20;   localTime: string;

&#x20; };

&#x20; currentPath: string;

&#x20; referrer: string;

&#x20; timeOnSite: string;

&#x20; pagesViewed: number;

&#x20; liveKeystroke: string;

&#x20; assignedAgent: string | null;

&#x20; brandId: string;

&#x20; isReturning: boolean;

&#x20; resolvedAuthorName?: string;

}



export const mockRadarVisitors: RadarVisitor\[] = \[

&#x20; {

&#x20;   visitorUuid: "vis-8841-tx",

&#x20;   status: "in\_chat",

&#x20;   geo: {

&#x20;     country: "US",

&#x20;     flag: "🇺🇸",

&#x20;     city: "Austin",

&#x20;     region: "TX",

&#x20;     localTime: "1:45 PM CDT"

&#x20;   },

&#x20;   currentPath: "/pricing#ghostwriting",

&#x20;   referrer: "Google CPC (Memoir Packages)",

&#x20;   timeOnSite: "4m 12s",

&#x20;   pagesViewed: 3,

&#x20;   liveKeystroke: "and does it include copyright registration...",

&#x20;   assignedAgent: "Mark Davis (Ali Khan)",

&#x20;   brandId: "brand-01",

&#x20;   isReturning: true,

&#x20;   resolvedAuthorName: "Johnathan Smith"

&#x20; },

&#x20; {

&#x20;   visitorUuid: "vis-9920-fl",

&#x20;   status: "typing\_unserved",

&#x20;   geo: {

&#x20;     country: "US",

&#x20;     flag: "🇺🇸",

&#x20;     city: "Miami",

&#x20;     region: "FL",

&#x20;     localTime: "2:45 PM EDT"

&#x20;   },

&#x20;   currentPath: "/childrens-book-illustrations",

&#x20;   referrer: "Meta Ads (Illustration Lead Gen)",

&#x20;   timeOnSite: "1m 40s",

&#x20;   pagesViewed: 2,

&#x20;   liveKeystroke: "Do you do 3D watercolor styles?",

&#x20;   assignedAgent: null,

&#x20;   brandId: "brand-01",

&#x20;   isReturning: false

&#x20; },

&#x20; {

&#x20;   visitorUuid: "vis-1044-on",

&#x20;   status: "idle",

&#x20;   geo: {

&#x20;     country: "CA",

&#x20;     flag: "🇨🇦",

&#x20;     city: "Toronto",

&#x20;     region: "ON",

&#x20;     localTime: "2:45 PM EDT"

&#x20;   },

&#x20;   currentPath: "/kdp-formatting-guide-2026",

&#x20;   referrer: "Organic Direct Search",

&#x20;   timeOnSite: "0m 45s",

&#x20;   pagesViewed: 1,

&#x20;   liveKeystroke: "",

&#x20;   assignedAgent: null,

&#x20;   brandId: "brand-02",

&#x20;   isReturning: false

&#x20; }

];



5\. Multi-Brand Creative Asset Fixtures (mockAssets)

TypeScript

export interface WorkSample {

&#x20; id: string;

&#x20; brandId: string;

&#x20; niche: string;

&#x20; mediaType: "image" | "pdf" | "audio" | "video";

&#x20; title: string;

&#x20; fileUrl: string;

&#x20; thumbnailUrl: string;

&#x20; watermarkApplied: boolean;

&#x20; tags: string\[];

&#x20; metaDescription: string;

}



export const mockAssets: WorkSample\[] = \[

&#x20; {

&#x20;   id: "asset-01",

&#x20;   brandId: "brand-01",

&#x20;   niche: "Epic Fantasy",

&#x20;   mediaType: "image",

&#x20;   title: "Dragon Realms - Hardback Jacket",

&#x20;   fileUrl: "/assets/samples/dragon\_realms\_cover.jpg",

&#x20;   thumbnailUrl: "/assets/samples/dragon\_realms\_thumb.jpg",

&#x20;   watermarkApplied: true,

&#x20;   tags: \["3D Typography", "Hardback Jacket", "Foil Finish"],

&#x20;   metaDescription: "Custom illustrated hardback jacket with embossed gold typography. Designed for Amazon KDP print."

&#x20; },

&#x20; {

&#x20;   id: "asset-02",

&#x20;   brandId: "brand-01",

&#x20;   niche: "Children's Art",

&#x20;   mediaType: "image",

&#x20;   title: "Luna \& The Forest Sprite (Watercolor Spread)",

&#x20;   fileUrl: "/assets/samples/luna\_forest\_sample.jpg",

&#x20;   thumbnailUrl: "/assets/samples/luna\_thumb.jpg",

&#x20;   watermarkApplied: true,

&#x20;   tags: \["Childrens", "Character Design", "2D Watercolor"],

&#x20;   metaDescription: "Double-page spread illustration with hand-painted digital watercolor textures for children's picture book."

&#x20; },

&#x20; {

&#x20;   id: "asset-03",

&#x20;   brandId: "brand-01",

&#x20;   niche: "Interior Layout",

&#x20;   mediaType: "pdf",

&#x20;   title: "Memoir Custom Drop-Caps Layout Proof",

&#x20;   fileUrl: "/assets/samples/memoir\_interior\_proof.pdf",

&#x20;   thumbnailUrl: "/assets/samples/pdf\_icon.svg",

&#x20;   watermarkApplied: true,

&#x20;   tags: \["InDesign", "Print Ready", "6x9 Paperback"],

&#x20;   metaDescription: "12-page sample proof showing ornamental header styles, running footers, and custom drop-caps."

&#x20; },

&#x20; {

&#x20;   id: "asset-04",

&#x20;   brandId: "brand-02",

&#x20;   niche: "Audiobooks",

&#x20;   mediaType: "audio",

&#x20;   title: "British RP Male Narrator - Mystery/Thriller",

&#x20;   fileUrl: "/assets/samples/audio\_reel\_british\_male.mp3",

&#x20;   thumbnailUrl: "/assets/samples/waveform.svg",

&#x20;   watermarkApplied: false,

&#x20;   tags: \["ACX Certified", "Mastered 192kbps", "Mystery"],

&#x20;   metaDescription: "35-second mastered sample reel featuring character voices and pacing for ACX/Audible distribution."

&#x20; }

];



6\. Closed-Won Audit \& SLA Compliance Fixtures (mockAuditLogs)

TypeScript

export interface ClosedWonDeal {

&#x20; id: string;

&#x20; clientName: string;

&#x20; brandName: string;

&#x20; personaPseudonym: string;

&#x20; realStaffName: string;

&#x20; totalContractValue: number;

&#x20; verifiedDeposit: number;

&#x20; stripeTransactionId: string;

&#x20; timestamp: string;

}



export const mockClosedWonDeals: ClosedWonDeal\[] = \[

&#x20; {

&#x20;   id: "deal-closed-01",

&#x20;   clientName: "Elena Rostova",

&#x20;   brandName: "Apex Publishing Hub",

&#x20;   personaPseudonym: "Mark Davis",

&#x20;   realStaffName: "Ali Khan",

&#x20;   totalContractValue: 2800.00,

&#x20;   verifiedDeposit: 1400.00,

&#x20;   stripeTransactionId: "ch\_3Mkp9284ApexUSD",

&#x20;   timestamp: "2026-10-26T18:14:00Z"

&#x20; },

&#x20; {

&#x20;   id: "deal-closed-02",

&#x20;   clientName: "Robert Chen",

&#x20;   brandName: "Royal Ghostwriters",

&#x20;   personaPseudonym: "Sarah Vance",

&#x20;   realStaffName: "Zain Malik",

&#x20;   totalContractValue: 1500.00,

&#x20;   verifiedDeposit: 750.00,

&#x20;   stripeTransactionId: "ch\_3Nsk1199RoyalUSD",

&#x20;   timestamp: "2026-10-26T15:30:00Z"

&#x20; },

&#x20; {

&#x20;   id: "deal-closed-03",

&#x20;   clientName: "Arthur Pendleton",

&#x20;   brandName: "Apex Publishing Hub",

&#x20;   personaPseudonym: "Mark Davis",

&#x20;   realStaffName: "Ali Khan",

&#x20;   totalContractValue: 3200.00,

&#x20;   verifiedDeposit: 1600.00,

&#x20;   stripeTransactionId: "ch\_3Lop4401ApexUSD",

&#x20;   timestamp: "2026-10-25T21:45:00Z"

&#x20; }

];



7\. Simulated Client-Side Event Bus (EventBus.ts)

To simulate live floor action without an active WebSocket server, the prototype uses an interval-driven event emulator.

TypeScript

// /src/lib/eventBus.ts

export type EventListener = (payload: any) => void;



class ClientEventBus {

&#x20; private listeners: { \[event: string]: EventListener\[] } = {};



&#x20; subscribe(event: string, callback: EventListener) {

&#x20;   if (!this.listeners\[event]) {

&#x20;     this.listeners\[event] = \[];

&#x20;   }

&#x20;   this.listeners\[event].push(callback);

&#x20;   return () => {

&#x20;     this.listeners\[event] = this.listeners\[event].filter(cb => cb !== callback);

&#x20;   };

&#x20; }



&#x20; emit(event: string, payload: any) {

&#x20;   if (this.listeners\[event]) {

&#x20;     this.listeners\[event].forEach(cb => cb(payload));

&#x20;   }

&#x20; }

}



export const eventBus = new ClientEventBus();



// Simulation Hooks for Prototype Testing

export function startPrototypeSimulation() {

&#x20; if (typeof window === "undefined") return;



&#x20; // 1. Simulate Visitor Keystroke Frames every 4 seconds

&#x20; const keystrokePhrases = \[

&#x20;   "do you provide hardback formatting?",

&#x20;   "how much for 40,000 words?",

&#x20;   "can i see samples of children's art?",

&#x20;   "does this include copyright registration?"

&#x20; ];

&#x20; let phraseIdx = 0;



&#x20; setInterval(() => {

&#x20;   eventBus.emit("visitor:keystroke", {

&#x20;     visitorUuid: "vis-9920-fl",

&#x20;     text: keystrokePhrases\[phraseIdx % keystrokePhrases.length]

&#x20;   });

&#x20;   phraseIdx++;

&#x20; }, 4500);



&#x20; // 2. Decrement SLA timers and broadcast minute updates

&#x20; setInterval(() => {

&#x20;   eventBus.emit("sla:tick", { timestamp: new Date().toISOString() });

&#x20; }, 60000);

}



8\. Master Execution Instructions for Google Antigravity

Add the following instructions to the top of your SPEC.md or paste them into Antigravity’s instruction prompt to direct code generation:

Markdown

\### ANTIGRAVITY EXECUTION DIRECTIVE:

1\. Initialize the application using Next.js 15 (App Router), Tailwind CSS v4, Lucide-React icons, and Radix UI primitives.

2\. Build all core routes:

&#x20;  - `/radar`: Live visitor table with keystroke streaming and chat transfer modal.

&#x20;  - `/leads/\[id]`: 3-column lead profile, activity feed, and brand-locked email workspace.

&#x20;  - `/assets`: Creative asset gallery with one-click chat injection.

&#x20;  - `/campaigns`: Outbound sequence builder with 3-tier fallback preview matrix.

&#x20;  - `/admin/audit`: Owner KPI cockpit, SLA breach manager, and closed-won audit log.

3\. Place all data structures from Phase 4 directly into `/src/data/mockStore.ts` and wrap the application root in `CRMContext.tsx`.

4\. Ensure interactive states function out of the box:

&#x20;  - Clicking "Generate Dynamic Contract" slides out the `<ContractDrawer/>` with pre-filled deal data.

&#x20;  - Clicking "Issue Governed Payment Link" opens the `<PaymentLinkModal/>` with price floor checks ($800 minimum).

&#x20;  - Clicking "Move to Cold / Snooze" requires selecting a snooze reason and future contact date.

&#x20;  - Opening `LEAD-9044` triggers the `<CollisionBlockModal/>` alert dialog.





