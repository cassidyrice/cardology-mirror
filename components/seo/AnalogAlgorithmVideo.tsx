import { DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";

export function AnalogAlgorithmVideo({ utmCampaign = "tool_page" }: { utmCampaign?: string }) {
  return (
    <section
      aria-labelledby="analog-algo-video-heading"
      className="mx-auto w-full max-w-4xl border-t border-black/10 px-5 py-10 sm:px-8"
    >
      <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
        <div className="grid items-center gap-6 p-5 sm:p-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-[#0E0E10]">
              <video
                className="h-full w-full object-contain"
                controls
                playsInline
                preload="none"
                poster="/videos/the-analog-algorithm-poster.png"
              >
                <source src="/videos/the-analog-algorithm.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
          <div className="flex flex-col gap-3 md:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B30D29]">
              Watch · 2 min 29 sec
            </span>
            <h2
              id="analog-algo-video-heading"
              className="text-xl font-bold leading-snug text-[#0E0E10]"
            >
              The Analog Algorithm
            </h2>
            <p className="text-sm leading-relaxed text-black/65">
              See how the 52-card matrix, 90-year spreads, and five simultaneous timescales map out your cards.
            </p>
            <a
              href={dailyAppUtmUrl(utmCampaign, "video_block")}
              data-daily-app-link
              data-placement="seo-analog-video"
              className="mt-1 inline-flex w-fit items-center rounded-lg bg-[#0E0E10] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B30D29]"
            >
              Try Card Blueprint Daily ({DAILY_APP_PRICE}) ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
