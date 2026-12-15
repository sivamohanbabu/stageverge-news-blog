"use client";

import { useMemo, useState } from "react";
import { AUTHOR_PROFILE, type ExperienceTrack } from "./data/author";
import { Icon } from "./icons";

export default function AuthorSection() {
  const [selectedTrack, setSelectedTrack] = useState<ExperienceTrack>("All");
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [activeExpIdx, setActiveExpIdx] = useState<number>(0);

  const filteredProjects = useMemo(() => {
    return AUTHOR_PROFILE.projects.filter((project) => {
      const matchesTrack =
        selectedTrack === "All" || project.track === selectedTrack;
      const matchesSkill =
        !selectedSkill || project.stack.includes(selectedSkill);
      return matchesTrack && matchesSkill;
    });
  }, [selectedTrack, selectedSkill]);

  return (
    <section className="sony-section sony-author-section" id="author" aria-labelledby="author-title">
      <div className="sony-container">
        <div className="sony-section-head">
          <div>
            <p className="sony-kicker">HUMAN EXPERIENCE &amp; PRACTICE · STAGEVERGE.COM</p>
            <h2 id="author-title">Siva Veludurthi — Experience &amp; Programs</h2>
          </div>

          <div className="author-track-tabs" role="tablist" aria-label="Filter experience by track">
            {AUTHOR_PROFILE.tracks.map((track) => (
              <button
                key={track}
                type="button"
                role="tab"
                aria-selected={selectedTrack === track}
                className={`sony-tab${selectedTrack === track ? " active" : ""}`}
                onClick={() => setSelectedTrack(track)}
              >
                {track}
              </button>
            ))}
          </div>
        </div>

        <div className="author-showcase-grid">
          {/* Author Profile Card */}
          <aside className="author-profile-card">
            <div className="author-studio-visual">
              <img
                src={AUTHOR_PROFILE.image}
                alt="Siva Veludurthi training and systems studio"
                className="author-studio-img"
                loading="lazy"
              />
              <span className="author-studio-tag">TRAINING · SYSTEMS · PRACTICE</span>
            </div>
            <div className="author-card-banner">
              <div className="author-monogram">{AUTHOR_PROFILE.initials}</div>
              <div>
                <h3>{AUTHOR_PROFILE.name}</h3>
                <p className="author-handle">@{AUTHOR_PROFILE.handle}</p>
              </div>
            </div>

            <div className="author-role-strip">
              <span>{AUTHOR_PROFILE.role}</span>
              <span>·</span>
              <span>{AUTHOR_PROFILE.location}</span>
            </div>

            <p className="author-bio">{AUTHOR_PROFILE.bio}</p>

            <div className="author-links">
              <a
                href={AUTHOR_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sony-btn-primary"
              >
                GitHub Profile <Icon name="external" size={14} />
              </a>
              <a
                href={AUTHOR_PROFILE.website}
                target="_blank"
                rel="noopener noreferrer"
                className="sony-btn-outline"
              >
                sattjiva.com ↗
              </a>
            </div>

            <div className="author-skills-block">
              <div className="author-skills-head">
                <span className="sony-kicker">INTERACTIVE STACK FILTER</span>
                {selectedSkill && (
                  <button
                    type="button"
                    className="skill-reset-btn"
                    onClick={() => setSelectedSkill(null)}
                  >
                    Clear ({selectedSkill})
                  </button>
                )}
              </div>
              <div className="author-skill-pills">
                {AUTHOR_PROFILE.skills.map((skill) => {
                  const active = selectedSkill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`author-skill-pill${active ? " active" : ""}`}
                      onClick={() => setSelectedSkill(active ? null : skill)}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Interactive Experience Timeline & Projects */}
          <div className="author-experience-col">
            <div className="exp-timeline-list" aria-label="Experience highlights">
              {AUTHOR_PROFILE.experienceHighlights.map((item, idx) => {
                const isOpen = activeExpIdx === idx;
                return (
                  <button
                    key={item.period}
                    type="button"
                    className={`exp-timeline-item${isOpen ? " active" : ""}`}
                    onClick={() => setActiveExpIdx(idx)}
                  >
                    <div className="exp-item-head">
                      <span className="exp-index">0{idx + 1}</span>
                      <div className="exp-item-titles">
                        <span className="exp-period">{item.period}</span>
                        <strong>{item.title}</strong>
                      </div>
                      <span className="exp-chevron">
                        <Icon name="chevron" size={16} />
                      </span>
                    </div>
                    {isOpen && <p className="exp-detail">{item.detail}</p>}
                  </button>
                );
              })}
            </div>

            <div className="author-projects-head">
              <p className="sony-kicker">
                PROGRAMS &amp; PROJECTS ({filteredProjects.length})
              </p>
              {(selectedTrack !== "All" || selectedSkill) && (
                <button
                  type="button"
                  className="skill-reset-btn"
                  onClick={() => {
                    setSelectedTrack("All");
                    setSelectedSkill(null);
                  }}
                >
                  Reset filters
                </button>
              )}
            </div>

            {filteredProjects.length === 0 ? (
              <div className="sony-empty">
                <p>No featured repositories match both filters. Clear one filter to view projects.</p>
              </div>
            ) : (
              <div className="author-projects-grid">
                {filteredProjects.map((project) => (
                  <a
                    key={project.repo}
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="author-project-card"
                  >
                    <div className="project-card-top">
                      <span className="project-track-tag">{project.track}</span>
                      <span className="project-highlight">{project.highlight}</span>
                    </div>
                    <strong>{project.name}</strong>
                    <p>{project.summary}</p>
                    <div className="project-stack-row">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className={selectedSkill === tech ? "matched" : ""}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="project-repo-link">
                      github.com/sivamohanbabu/{project.repo} ↗
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
