import type { Metadata } from "next";
import { Suspense } from "react";
import { Footprints, Plus, TrainFront } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, Chip } from "@/components/jungle/button";
import { CompassNav } from "@/components/jungle/compass-nav";
import { TrailDivider, VineHeading } from "@/components/jungle/dividers";
import { EmptyState } from "@/components/jungle/empty-state";
import { GuardianPostcard } from "@/components/jungle/guardian-postcard";
import {
  BasecampIcon,
  CompassIcon,
  FootprintsIcon,
  HillIcon,
  LaunchIcon,
  LeafIcon,
  ShieldHeartIcon,
  StampIcon,
  TeaCupIcon,
  TentIcon,
  TicketIcon,
} from "@/components/jungle/icons";
import { FootstepsLoader, PaperSkeleton } from "@/components/jungle/loaders";
import { LogbookTable } from "@/components/jungle/logbook-table";
import { Scene, type SceneName } from "@/components/jungle/scenes";
import { Stamp } from "@/components/jungle/stamp";
import { TicketStub } from "@/components/jungle/ticket-stub";
import { TrailPin } from "@/components/jungle/trail-pin";
import { TrailTicket } from "@/components/jungle/trail-ticket";
import { TrailTimeline } from "@/components/jungle/trail-timeline";
import { formatTaka } from "@/lib/utils";
import { CreateTripForm } from "@/components/trips/create-trip-form";
import { getPlaces } from "@/lib/places";
import { FieldNotesDemo } from "./field-notes-demo";

export const metadata: Metadata = {
  title: "Styleguide · TourBuzz BD",
  robots: { index: false, follow: false },
};

const SWATCHES = [
  ["--forest-900", "Deep Forest"],
  ["--moss-600", "Moss"],
  ["--leaf-400", "Leaf"],
  ["--tea-400", "Tea Gold"],
  ["--sunrise-500", "Sunrise"],
  ["--river-600", "River Teal"],
  ["--clay-600", "Clay Earth"],
  ["--paper-50", "Paper Cream"],
  ["--ink-900", "Ink"],
  ["--monsoon-600", "Monsoon Red"],
] as const;

const SEMANTIC = [
  "--bg",
  "--surface",
  "--surface-raised",
  "--text",
  "--text-muted",
  "--accent",
  "--cta",
  "--primary",
  "--success",
  "--info",
  "--danger",
  "--stamp",
];

const SCENES: SceneName[] = ["hill", "river", "tent", "beach", "tea"];

const LEDGER = [
  { id: "1", what: "Jeep bhara, Ruiluipara", by: "Rafi", amount: 4800 },
  { id: "2", what: "Lunch at Konglak", by: "Nusrat", amount: 1650 },
  { id: "3", what: "Cottage, 2 rat", by: "Tariful", amount: 9000 },
];

/** Living reference of every token and component. Not linked in nav, noindex. */
export default function StyleguidePage() {
  return (
    <div className="paper-grain min-h-dvh bg-bg pb-28">
      <header className="relative overflow-hidden border-b-[1.5px] border-line-strong">
        <div className="h-40 sm:h-52">
          <Scene name="hill" />
        </div>
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              TourBuzz BD · Field manual
            </p>
            <h1 className="font-display text-4xl text-text sm:text-5xl">Jungle Expedition</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-14 px-5 pt-10 sm:px-8">
        {/* Colour */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="01 · Colour">Palette</VineHeading>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {SWATCHES.map(([token, name], i) => (
              <div
                key={token}
                className="bg-surface p-2"
                style={{ boxShadow: "var(--shadow-paper)", transform: `rotate(${(i % 3) - 1}deg)` }}
              >
                <div className="h-14 border border-line" style={{ background: `var(${token})` }} />
                <p className="mt-2 text-sm font-semibold text-text">{name}</p>
                <p className="font-mono text-[11px] text-muted">{token}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {SEMANTIC.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-2 border border-line bg-surface px-2 py-1 font-mono text-xs text-text"
              >
                <span className="h-4 w-4 border border-line" style={{ background: `var(${t})` }} />
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* Type */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="02 · Type">Tiro Bangla + Anek Bangla</VineHeading>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="font-display text-5xl leading-tight text-text">Cholo ghurte jai!</p>
              <p className="font-display text-3xl text-text">চলো ঘুরতে যাই · সাজেক ভ্যালি</p>
              <p className="mt-2 text-sm text-muted">Display: Tiro Bangla 400</p>
            </div>
            <div className="space-y-2 text-text">
              <p className="text-lg">Bondhu-der sathe trip plan, hisab ar safety, ek jaygay.</p>
              <p className="text-base">বন্ধুদের সাথে ট্রিপ প্ল্যান, হিসাব আর নিরাপত্তা, এক জায়গায়।</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
                Seat · Coach · PNR · Departs
              </p>
              <p className="font-display text-3xl tabular-nums">{formatTaka(15450)}</p>
              <p className="text-sm text-muted">Body: Anek Bangla (variable)</p>
            </div>
          </div>
        </section>

        {/* Buttons & chips */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="03 · Actions">Buttons, chips</VineHeading>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="cta">
              <Plus /> Notun trip
            </Button>
            <Button variant="primary">Ami jacchi</Button>
            <Button variant="outline">Pore dekhbo</Button>
            <Button variant="ghost">Skip</Button>
            <Button variant="danger">SOS</Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip>Transport</Chip>
            <Chip tone="good">Confirmed</Chip>
            <Chip tone="info">Booked</Chip>
            <Chip tone="warn">Token baki</Chip>
            <Chip tone="danger">Overdue</Chip>
          </div>
        </section>

        {/* Tickets */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="04 · Tickets">Trail tickets &amp; stubs</VineHeading>
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <TrailTicket
              featured
              title="Sajek Valley Expedition"
              route="Dhaka → Khagrachhari → Sajek"
              dateLabel="12 Jan"
              durationLabel="3 din"
              confirmed={6}
              total={8}
              scene="hill"
              locked
            />
            <div className="flex flex-col gap-4 lg:-ml-10 lg:mt-14">
              <TrailTicket
                title="Sundarbans by launch"
                route="Khulna · Mongla"
                dateLabel="2 Feb"
                durationLabel="2 din"
                confirmed={3}
                total={10}
                scene="river"
              />
              <TrailTicket
                title="Cox's Bazar weekend"
                route="Chattogram · Cox's Bazar"
                dateLabel="20 Feb"
                durationLabel="2 din"
                confirmed={1}
                total={5}
                scene="beach"
              />
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <TicketStub
              mode="bus"
              from="Dhaka"
              to="Khagrachhari"
              departs="10:30 PM, Saydabad counter"
              operator="Shanti Paribahan"
              seat="C1–C4"
              coach="Non-AC"
              pnr="SP-7731"
              status="booked"
            />
            <TicketStub
              mode="launch"
              from="Sadarghat"
              to="Barishal"
              departs="8:00 PM"
              operator="Sundarban-12"
              status="not_booked"
            />
          </div>
        </section>

        {/* Stamps & pins */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="05 · Ink">Stamps &amp; trail pins</VineHeading>
          <div className="flex flex-wrap items-center gap-6">
            <Stamp label="CONFIRMED" tone="good" animate />
            <Stamp label="PAID" animate delay={0.2} rotate={6} />
            <Stamp label="SAFE" tone="good" animate delay={0.4} rotate={-4} />
            <Stamp
              label="VISITED"
              ring="BANDARBAN · CHATTOGRAM ·"
              animate
              delay={0.6}
              rotate={10}
            />
            <Stamp label="SETTLED" shape="rect" rotate={-5} />
            <Stamp label="SOS" shape="rect" tone="danger" ring="999 · CALL NOW" rotate={3} />
          </div>
          <div className="flex flex-wrap gap-4">
            <TrailPin name="First Trip" icon={<TentIcon />} color="forest" />
            <TrailPin name="Launch Lover" icon={<LaunchIcon />} color="river" />
            <TrailPin
              name="Train Traveller"
              icon={<TrainFront strokeWidth={1.75} />}
              color="clay"
            />
            <TrailPin name="Hill Hiker" icon={<HillIcon />} color="moss" />
            <TrailPin name="Chanda Champion" icon={<StampIcon />} color="sunrise" />
            <TrailPin
              name="Early Confirmer"
              icon={<Footprints strokeWidth={1.75} />}
              earned={false}
            />
          </div>
        </section>

        {/* Timeline + postcard */}
        <section className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <VineHeading kicker="06 · Trail">Timeline</VineHeading>
            <TrailTimeline
              stops={[
                {
                  id: "a",
                  time: "6:30 AM",
                  title: "Khagrachhari pouchhe gechhi",
                  detail: "Shapla chottor",
                  icon: <FootprintsIcon />,
                  done: true,
                },
                {
                  id: "b",
                  time: "10:00 AM",
                  title: "Jeep e Sajek",
                  detail: "Army escort 10:30",
                  icon: <TicketIcon />,
                  done: true,
                },
                {
                  id: "c",
                  time: "5:20 PM",
                  title: "Konglak e sunset",
                  detail: "Golden hour 5:05 PM",
                  icon: <HillIcon />,
                },
                { id: "d", time: "8:00 PM", title: "Cottage e dinner", icon: <TeaCupIcon /> },
              ]}
            />
          </div>
          <div className="flex flex-col gap-5">
            <VineHeading kicker="07 · Guardian">Postcard</VineHeading>
            <GuardianPostcard
              traveller="Tariful's trip"
              status="safe"
              lastUpdate="25 min ago (9:12 PM)"
              place="Hotel, Sajek (Rangamati)"
              note="Kal shokal 7 tay Khagrachhari-r dike roana dibe."
            />
          </div>
        </section>

        {/* Logbook */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="08 · Ledger">Logbook table</VineHeading>
          <LogbookTable
            caption="Trip expenses"
            rows={LEDGER}
            rowKey={(r) => r.id}
            columns={[
              { key: "what", header: "Khoroch", cell: (r) => r.what },
              { key: "by", header: "Paid by", cell: (r) => r.by },
              {
                key: "amount",
                header: "Amount",
                align: "right",
                cell: (r) => formatTaka(r.amount),
              },
            ]}
          />
        </section>

        {/* Forms & modal & loaders */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="09 · Notes">Field notes, loaders</VineHeading>
          <FieldNotesDemo />
          <TrailDivider />
          <FootstepsLoader label="Trip gulo ana hocche" />
          <div className="grid grid-cols-3 gap-3">
            <PaperSkeleton className="h-20" />
            <PaperSkeleton className="h-20" />
            <PaperSkeleton className="h-20" />
          </div>
        </section>

        {/* Empty states */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="10 · States">Empty, error, offline</VineHeading>
          <div className="grid gap-10 sm:grid-cols-3">
            <EmptyState
              scene="tent"
              title="Ekhono kono trip nai"
              body="Jungle opekkhay ache. Prothom trip ta tumi-i shuru koro."
              action={
                <Button variant="cta">
                  <Plus /> Notun trip
                </Button>
              }
            />
            <EmptyState
              scene="river"
              tone="error"
              title="Launch miss hoye gelo"
              body="Data ante parlam na. Abar try koro."
              action={<Button variant="outline">Try again</Button>}
            />
            <EmptyState
              scene="tea"
              tone="offline"
              title="Network nai, cha khao"
              body="Tomar ticket ar plan offline e o dekha jabe."
            />
          </div>
        </section>

        {/* Scenes & icons */}
        <section className="flex flex-col gap-5">
          <VineHeading kicker="11 · Scenes">Illustrations &amp; icons</VineHeading>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {SCENES.map((s) => (
              <figure
                key={s}
                className="bg-surface p-1.5"
                style={{ boxShadow: "var(--shadow-paper)" }}
              >
                <div className="h-24 overflow-hidden">
                  <Scene name={s} />
                </div>
                <figcaption className="pt-1 text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {s}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="flex flex-wrap gap-5 text-text">
            {[
              CompassIcon,
              TentIcon,
              LaunchIcon,
              HillIcon,
              LeafIcon,
              StampIcon,
              TicketIcon,
              ShieldHeartIcon,
              TeaCupIcon,
              FootprintsIcon,
              BasecampIcon,
            ].map((Icon, i) => (
              <Icon key={i} className="h-7 w-7" />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <VineHeading kicker="12 · Trip planner">Trip planner + District Picker</VineHeading>
          <p className="text-sm text-muted">
            Live demo of the Create Trip form. Submitting here asks you to log in.
          </p>
          <div
            className="torn-top bg-surface px-5 pb-8 pt-10"
            style={{ boxShadow: "var(--shadow-paper)" }}
          >
            <Suspense fallback={<PaperSkeleton className="h-64" />}>
              <PlannerDemo />
            </Suspense>
          </div>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20">
        <Suspense fallback={null}>
          <CompassNav />
        </Suspense>
      </div>
    </div>
  );
}

async function PlannerDemo() {
  const { districts, divisions } = await getPlaces();
  return <CreateTripForm districts={districts} divisions={divisions} />;
}
