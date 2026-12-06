import { useEffect } from "react";
import Header from "../components/Header.jsx";

function AboutPage() {
  useEffect(() => {
    document.title = "About Us | Diecast Zone";
  }, []);

  return (
    <>
      <style key="0">{"\n      .hard-edge {\n        border-radius: 0 !important;\n      }\n    "}</style>
      <div className={"bg-surface text-on-surface font-body-md antialiased overflow-x-hidden"}>
        <Header />
        <aside className={"fixed inset-y-0 left-0 z-50 flex h-full w-80 -translate-x-full transform flex-col border-r-4 border-ink-black bg-surface-white p-base shadow-none transition-transform duration-300 md:hidden"} id={"nav-drawer"}>
      <div className={"mb-8 flex items-center justify-between p-4"}>
        <h2 className={"font-headline-md text-headline-md text-ink-black"}>
          COLLECTIONS
        </h2>

        <button type={"button"} className={"text-ink-black hover:text-primary"} id={"close-drawer"}>
          <span className={"material-symbols-outlined"} data-icon={"close"}>
            close
          </span>
        </button>
      </div>

      <nav className={"flex flex-col gap-2"}>
        <a className={"flex items-center gap-4 rounded-DEFAULT p-4 font-label-md text-label-md text-ink-black transition-all hover:bg-secondary-container hover:bg-surface-container"} href={"#"}>
          <span className={"material-symbols-outlined"} data-icon={"precision_manufacturing"}>
            precision_manufacturing
          </span>
          Lego Technic
        </a>

        <a className={"flex items-center gap-4 rounded-DEFAULT p-4 font-label-md text-label-md text-ink-black transition-all hover:bg-secondary-container hover:bg-surface-container"} href={"#"}>
          <span className={"material-symbols-outlined"} data-icon={"rocket_launch"}>
            rocket_launch
          </span>
          Star Wars
        </a>

        <a className={"flex items-center gap-4 rounded-DEFAULT p-4 font-label-md text-label-md text-ink-black transition-all hover:bg-secondary-container hover:bg-surface-container"} href={"#"}>
          <span className={"material-symbols-outlined"} data-icon={"directions_car"}>
            directions_car
          </span>
          Speed Champions
        </a>

        <a className={"flex items-center gap-4 rounded-DEFAULT p-4 font-label-md text-label-md text-ink-black transition-all hover:bg-secondary-container hover:bg-surface-container"} href={"#"}>
          <span className={"material-symbols-outlined"} data-icon={"directions_car"}>
            directions_car
          </span>
          Cars
        </a>

        <a className={"flex items-center gap-4 rounded-DEFAULT p-4 font-label-md text-label-md text-ink-black transition-all hover:bg-secondary-container hover:bg-surface-container"} href={"#"}>
          <span className={"material-symbols-outlined"} data-icon={"motorcycle"}>
            motorcycle
          </span>
          Motorcycles
        </a>
      </nav>
    </aside><main className={"mx-auto max-w-[1440px]"}>
      

      <section className={"px-margin-mobile py-12 md:px-margin-desktop md:py-24"}>
        <div className={"grid grid-cols-1 items-center gap-gutter md:grid-cols-12"}>
          <div className={"space-y-6 md:col-span-6"}>
            <h1 className={"font-display-lg text-headline-lg-mobile uppercase tracking-tighter text-ink-black md:text-display-lg"}>
              Engineered for
              <span className={"text-primary"}>Collectors</span>
            </h1>

            <p className={"border-l-4 border-primary pl-4 font-body-lg text-body-lg text-secondary"}>
              Diecast Zone is more than a store. It is a highly curated
              repository of precision scale models, designed for those who
              appreciate the engineering, history, and craftsmanship of the
              world's most iconic vehicles and structures.
            </p>
          </div>

          <div className={"group relative h-64 w-full overflow-hidden rounded-DEFAULT border border-surface-dim bg-surface-container md:col-span-6 md:h-96"}>
            <div className={"pointer-events-none absolute inset-0 border-4 border-ink-black opacity-0 transition-opacity duration-300 group-hover:opacity-100"}></div>
          </div>
        </div>
      </section>

      

      <section className={"bg-surface-white px-margin-mobile py-12 md:px-margin-desktop md:py-24"}>
        <div className={"grid auto-rows-[250px] grid-cols-1 gap-gutter md:grid-cols-12"}>
          

          <div className={"group relative flex flex-col justify-end overflow-hidden rounded-DEFAULT border border-secondary bg-ink-black p-8 text-surface-white md:col-span-8"}>
            <div className={"absolute right-0 top-0 p-4"}>
              <span className={"material-symbols-outlined text-4xl text-primary"} data-icon={"flag"}>
                flag
              </span>
            </div>

            <h3 className={"font-headline-md text-headline-lg-mobile mb-2 md:text-headline-md"}>
              Our Mission
            </h3>

            <p className={"relative z-10 max-w-xl font-body-md text-body-md text-secondary-fixed-dim"}>
              To provide an uncompromising selection of high-fidelity models,
              ensuring every collector has access to the precise scale and
              detail they demand. We reject the generic in favor of the
              exceptional.
            </p>

            <div className={"pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"}></div>
          </div>

          

          <div className={"group flex flex-col justify-between rounded-DEFAULT border border-surface-dim bg-surface p-8 text-ink-black transition-all hover:shadow-[0px_4px_0px_rgba(95,94,94,0.3)] md:col-span-4"}>
            <div>
              <span className={"mb-2 block font-label-sm text-label-sm uppercase tracking-widest text-primary"}>
                Standards
              </span>

              <h4 className={"font-headline-md text-headline-md"}>Precision First</h4>
            </div>

            <p className={"font-body-md text-body-md text-secondary"}>
              Every model is vetted for accuracy, material quality, and
              authentic representation of the original engineering.
            </p>
          </div>

          

          <div className={"group relative flex flex-col items-center justify-center overflow-hidden rounded-DEFAULT bg-primary p-8 text-center text-on-primary md:col-span-4"}>
            <span className={"material-symbols-outlined mb-4 text-6xl"} data-icon={"verified"}>
              verified
            </span>

            <h4 className={"font-headline-md text-headline-md"}>Authorized Dealer</h4>

            <p className={"mt-2 font-body-md text-body-md opacity-90"}>
              Direct from premium manufacturers.
            </p>
          </div>

          

          <div className={"group relative overflow-hidden rounded-DEFAULT bg-surface-container md:col-span-8"}>
            <div className={"absolute bottom-0 left-0 w-full bg-ink-black/80 p-8 backdrop-blur-sm"}>
              <h4 className={"font-headline-md text-headline-md text-surface-white"}>
                The Build Experience
              </h4>

              <p className={"mt-1 font-label-md text-label-md font-bold uppercase tracking-widest text-primary"}>
                From Sprue to Showcase
              </p>
            </div>
          </div>
        </div>
      </section>

      

      <section className={"px-margin-mobile py-12 md:px-margin-desktop md:py-24"}>
        <div className={"grid grid-cols-1 gap-gutter md:grid-cols-2"}>
          

          <div>
            <h2 className={"mb-8 inline-block border-b-2 border-primary pb-4 font-display-lg text-headline-lg-mobile uppercase text-ink-black md:text-headline-lg"}>
              Contact HQ
            </h2>

            <ul className={"space-y-6"}>
              <li className={"flex items-start gap-4"}>
                <span className={"material-symbols-outlined mt-1 text-primary"} data-icon={"location_on"}>
                  location_on
                </span>

                <div>
                  <h5 className={"font-label-md text-label-md font-bold uppercase text-ink-black"}>
                    Facility Location
                  </h5>

                  <p className={"font-body-md text-body-md text-secondary"}>
                    Sector 7G, Industrial Park<br />
                    Neo-Tokyo, 90210
                  </p>
                </div>
              </li>

              <li className={"flex items-start gap-4"}>
                <span className={"material-symbols-outlined mt-1 text-primary"} data-icon={"mail"}>
                  mail
                </span>

                <div>
                  <h5 className={"font-label-md text-label-md font-bold uppercase text-ink-black"}>
                    Comms Channel
                  </h5>

                  <p className={"font-body-md text-body-md text-secondary"}>
                    dispatch@diecastzone.com
                  </p>
                </div>
              </li>

              <li className={"flex items-start gap-4"}>
                <span className={"material-symbols-outlined mt-1 text-primary"} data-icon={"call"}>
                  call
                </span>

                <div>
                  <h5 className={"font-label-md text-label-md font-bold uppercase text-ink-black"}>
                    Direct Line
                  </h5>

                  <p className={"font-body-md text-body-md text-secondary"}>
                    +1 (800) 555-DIECAST
                  </p>
                </div>
              </li>
            </ul>
          </div>

          

          <div className={"rounded-DEFAULT border border-surface-dim bg-surface-white p-8 shadow-[0px_4px_0px_rgba(95,94,94,0.1)]"}>
            <form className={"flex flex-col gap-6"} onSubmit={(event) => event.preventDefault()}>
              <div className={"flex flex-col gap-2"}>
                <label className={"font-label-md text-label-md uppercase text-ink-black"}>
                  Callsign (Name)
                </label>

                <input className={"rounded-none border border-ink-black bg-surface p-3 font-body-md outline-none transition-all focus:border-2 focus:border-ink-black focus:ring-0"} type={"text"} />
              </div>

              <div className={"flex flex-col gap-2"}>
                <label className={"font-label-md text-label-md uppercase text-ink-black"}>
                  Transmission Vector (Email)
                </label>

                <input className={"rounded-none border border-ink-black bg-surface p-3 font-body-md outline-none transition-all focus:border-2 focus:border-ink-black focus:ring-0"} type={"email"} />
              </div>

              <div className={"flex flex-col gap-2"}>
                <label className={"font-label-md text-label-md uppercase text-ink-black"}>
                  Message Data
                </label>

                <textarea className={"resize-none rounded-none border border-ink-black bg-surface p-3 font-body-md outline-none transition-all focus:border-2 focus:border-ink-black focus:ring-0"} rows={"4"} defaultValue={""}></textarea>
              </div>

              <button className={"mt-4 flex w-full items-center justify-center gap-2 rounded-none bg-primary px-6 py-4 font-label-md text-label-md uppercase tracking-widest text-surface-white transition-colors hover:bg-surface-tint"} type={"submit"}>
                Transmit Request

                <span className={"material-symbols-outlined text-sm"} data-icon={"send"}>
                  send
                </span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </main><footer className={"mt-12 grid w-full grid-cols-1 gap-gutter border-t-4 border-primary bg-ink-black px-margin-mobile py-12 md:grid-cols-2 md:px-margin-desktop"}>
      <div className={"flex flex-col justify-between"}>
        <div className={"mb-6 font-label-md text-label-md text-primary"}>
          <img alt={"Diecast Zone Logo"} className={"mb-2 h-8 w-8 rounded-DEFAULT object-contain"} src={"https://lh3.googleusercontent.com/aida-public/AB6AXuB62tX9FBDdqYywFMobtla7On49rbKAkHy4oXuHoZrjjsa_2Lygh7FSlpVH1946QcSOX3y9HtuDTEFI9I6BPKOBfRZaA1AMjsPuKAkmExHDKi0K4liWOpL-4runV7dkHivrxWeMQnDAU2S-QKesC-1-fpRCN84K4c5xhXNjqaw4nVdBZn4RelKgNHgmpzTvY_uHJR8V3jodw5KwuCJFUUSo6RWvkgQU1gx-86b3zlT_eIBSVJdyyShLWQ"} />

          DIECAST ZONE
        </div>

        <p className={"font-body-md text-body-md text-surface-white"}>
          © 2024 DIECAST ZONE. ENGINEERED FOR COLLECTORS.
        </p>
      </div>

      <div className={"flex flex-col justify-start md:items-end"}>
        <nav className={"flex flex-col gap-3 md:items-end"}>
          <a className={"font-body-md text-body-md text-primary underline transition-colors hover:text-surface-white focus:outline-none"} href={"#"}>
            About Us
          </a>

          <a className={"font-body-md text-body-md text-secondary-fixed-dim transition-colors hover:text-surface-white focus:outline-none"} href={"#"}>
            Shipping Policy
          </a>

          <a className={"font-body-md text-body-md text-secondary-fixed-dim transition-colors hover:text-surface-white focus:outline-none"} href={"#"}>
            Technical Specs
          </a>

          <a className={"font-body-md text-body-md text-secondary-fixed-dim transition-colors hover:text-surface-white focus:outline-none"} href={"#"}>
            Contact Support
          </a>
        </nav>
      </div>
    </footer>
      </div>
    </>
  );
}

export default AboutPage;
