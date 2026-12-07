import Image from "next/image";
import type { CSSProperties } from "react";
import { BackgroundRain } from "@/components/BackgroundRain";
import { DecodeText } from "@/components/DecodeText";
import { ProjectIndex } from "@/components/ProjectIndex";
import { SignOff } from "@/components/SignOff";
import { SocialLinks, profiles } from "@/components/SocialLinks";
import { projects } from "@/data/projects";

const promptName = "matt cicala";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <main id="main">
        <section
          className="hero page-width"
          id="top"
          aria-labelledby="intro-heading"
        >
          <h1 className="hero-prompt" id="intro-heading">
            <span className="sr-only">Matt Cicala</span>
            <span
              className="prompt-visual"
              aria-hidden="true"
              style={{ "--name-length": promptName.length } as CSSProperties}
            >
              <Image
                className="prompt-mark"
                src="/brand/mc.svg"
                alt=""
                width={72}
                height={80}
                loading="eager"
              />
              <span className="prompt-line">
                <span className="prompt-typed">{promptName}</span>
                <span className="prompt-cursor">_</span>
              </span>
            </span>
          </h1>
          <p className="hero-description">
            Web developer drawn to simple interfaces and thoughtful systems.
          </p>
          <SocialLinks variant="hero" />
        </section>
        <section
          className="work-section page-width"
          id="work"
          aria-labelledby="work-heading"
        >
          <h2 className="section-label" id="work-heading">
            <span className="sr-only">Projects</span>
            <DecodeText text="~/projects" />
            <span className="section-count" aria-hidden="true">
              {String(projects.length).padStart(2, "0")}
            </span>
          </h2>
          <ProjectIndex />
        </section>
      </main>
      <footer className="site-footer">
        <SignOff />
        <div className="footer-bar page-width">
          <a className="back-to-top" href="#top">
            Back to top
          </a>
          <nav className="footer-links" aria-label="Social profiles">
            {profiles.map((profile) => (
              <a
                key={profile.name}
                href={profile.url}
                target="_blank"
                rel="noreferrer"
              >
                {profile.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </nav>
          <BackgroundRain />
        </div>
      </footer>
    </>
  );
}
