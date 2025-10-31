"use client";

import { FadeInUp } from "./ScrollReveal";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Dictionary } from "../i18n/types";
interface Milestone {
  id: number;
  title: string;
  date: string;
  description?: string;
}

interface Award {
  award: number;
  prize: number;
  teamId: number;
  awardName: string;
}

interface Result {
  track: string;
  awards: Award[];
  display: boolean;
}

interface Project {
  id: number;
  name: string;
  description?: string;
  teamId: number;
  demoURI?: string;
}

interface Challenge {
  id: number;
  externalId: string;
  title: string;
  description: string;
  hostName: string;
  startTime: string;
  endTime: string;
  status: string;
  location: string;
  challengeTags: string[];
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
  result: Result[];
}

export default function LatestSummary({}: { dict: Dictionary }) {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        const response = await fetch("https://bewater-api.deno.dev/challenge", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "BeWater Monthly Hackathon 0x02",
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch challenge");
        }

        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setChallenge(data[0]);
          
          // Extract team IDs from results
          const allTeamIds: number[] = [];
          if (data[0].result) {
            data[0].result.forEach((result: Result) => {
              if (result.display && result.awards) {
                result.awards.forEach((award: Award) => {
                  allTeamIds.push(award.teamId);
                });
              }
            });
          }

          // Fetch project details if there are team IDs
          if (allTeamIds.length > 0) {
            try {
              const projectsResponse = await fetch("https://bewater-api.deno.dev/projects_by_teams", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  teamIds: allTeamIds,
                }),
              });

              if (projectsResponse.ok) {
                const projectsData = await projectsResponse.json();
                setProjects(projectsData);
                console.log("projects", projectsData);
              }
            } catch (projectsErr) {
              console.error("Failed to fetch projects:", projectsErr);
            }
          }
        }
        console.log("data", data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchChallenge();
  }, []);

  return (
    <FadeInUp>
      <section
        id="latest-summary"
        className="relative overflow-hidden w-full mx-auto min-h-[60vh] sm:min-h-[70vh] md:min-h-[80vh] flex items-center justify-center pb-20 sm:pb-28 md:pb-36 lg:pb-40 px-4 sm:px-6 md:px-8"
      >
        {/* 背景渐变光晕 - 移动端优化 */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute left-1/4 top-1/3 w-[80vw] h-[80vw] sm:w-[70vw] sm:h-[70vw] md:w-[60vw] md:h-[60vw] max-w-2xl max-h-2xl bg-gradient-to-br from-primary/15 via-accent/8 to-secondary/15 sm:from-primary/20 sm:via-accent/10 sm:to-secondary/20 blur-2xl sm:blur-3xl opacity-60 sm:opacity-70 dark:from-primary/30 dark:via-accent/20 dark:to-secondary/30 dark:opacity-80 dark:sm:opacity-90 rounded-full" />
        </div>

        {/* 主要内容容器 - 移动端布局优化 */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-6 sm:gap-7 md:gap-10 w-full max-w-6xl lg:justify-around mt-30">
          {loading ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
          ) : error ? (
            <div className="alert alert-error max-w-2xl">
              <span>{error}</span>
            </div>
          ) : challenge ? (
            <div className="w-full max-w-4xl">
              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h1 className="text-3xl lg:text-5xl font-black tech-heading mb-2 leading-tight text-white">
                    {challenge.title}
                  </h1>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {challenge.challengeTags.map((tag, index) => (
                      <span key={index} className="badge badge-outline text-white border-white">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="text-base text-white prose prose-invert max-w-none [&_*]:text-white [&_strong]:text-white [&_p]:text-white [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_h4]:text-white [&_ul]:text-white [&_li]:text-white">
                    <ReactMarkdown>{challenge.description}</ReactMarkdown>
                  </div>

                  {/* Display winning projects if available */}
                  {projects.length > 0 && (
                    <div className="mt-8 pt-8 border-t border-white/20">
                      <h3 className="text-2xl font-bold text-white mb-4">🏆 Winning Projects</h3>
                      <div className="grid gap-4">
                        {projects.map((project) => (
                          <div 
                            key={project.id} 
                            className={`bg-base-200 rounded-lg p-4 ${project.demoURI ? 'cursor-pointer hover:bg-base-300 transition-colors' : ''}`}
                            onClick={() => {
                              if (project.demoURI) {
                                window.open(project.demoURI, '_blank', 'noopener,noreferrer');
                              }
                            }}
                          >
                            <h4 className="text-xl font-semibold text-white mb-2">{project.name}</h4>
                            {project.description && (
                              <p className="text-sm text-white/80">{project.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 text-center">
                        <a 
                          href={`https://build.bewater.pro/en/campaigns/${challenge.externalId}/result`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline text-white border-white hover:bg-blue-500 hover:text-base-content transition-colors"
                        >
                          👀 查看更多细节
                        </a>
                        &nbsp;&nbsp;
                        <a 
                          href={`https://docs.qq.com/sheet/DQ1ZSWkVzS3ZmeW1V?tab=BB08J2`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline text-white border-white hover:bg-blue-500 hover:text-base-content transition-colors"
                        >
                          👀 看评委评论！
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="alert alert-info max-w-2xl">
              <span>No challenge found</span>
            </div>
          )}
        </div>
      </section>
    </FadeInUp>
  );
}
