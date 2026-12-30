# Projects

Every project on the site, in the order shown. Edit this file directly on GitHub.

<!--
HOW TO EDIT (this note is not shown on the site)

Add a repo: write these two lines at the end, then commit.
    ## HDR2SDR
    repo: HDR2SDR
A pull request then fills in the rest from the repo's README. Review it and merge.
(Your own repos need only the name; others need owner/name.)

Change anything: just edit the text. The sync only fills in parts that are empty,
so it never overwrites what you wrote. Delete a part to have it rewritten by AI.

Images: put files in my-portfolio/project-images/ (subfolders are fine), then pick them:
    image: cover.png                    card image: a filename...
    image: hdr2sdr/cover.png            ...or a path inside project-images/
    image: src/assets/Omnicimg.png      ...or a path inside src/assets/
    image: https://example.com/a.png    ...or any image URL
    detail-image: hdr2sdr/wide.png      wider image on the project page (optional)
If you set image yourself, the sync never replaces it.

Hide a project:     hidden: yes
"New" badge:        new: yes
Extra links:        demo: https://...   docs: https://...   link: https://...
Reorder: move the whole ## block up or down.

FULL EXAMPLE (copy it without the 4 leading spaces; every part but ## and repo is optional).
The "key: value" lines go straight under the ## line, then one empty line, then the text.

    ## HDR2SDR
    repo: HDR2SDR
    category: HDR to SDR Video Converter
    image: hdr2sdr/cover.png
    detail-image: hdr2sdr/wide.png
    demo: https://example.com
    new: yes

    A tool that converts HDR video to SDR with tone mapping. One or more sentences;
    line breaks inside the paragraph are fine.

    ### What I built
    - One thing you built per line
    - Another thing

    ### Results
    - 2x faster than X

    ### Tech
    Python, FFmpeg, OpenCV
-->

## Omnic
repo: Yash-Annapure/IT_Security_Agent
category: IT Security Agent
docs: https://github.com/Yash-Annapure/IT_Security_Agent/blob/main/Project_Documentation/project-documentation.md
image: Omnicimg.png
detail-image: omnicimg2ext.png
new: yes

An agentic vulnerability triage system that scans Python/npm lockfiles, container images, and SBOMs against NVD, CISA KEV, and OSV.dev, then sorts every match into escalated / confirmed / review_queue / rejected using a trained model with SHAP explanations. Runs fully offline in ~3.5s behind an MCP server, generates its own CycloneDX SBOMs, and never lets a lockfile enter the model's context. 223 tests at ~94% coverage.

### Tech
Python, MCP Server, vLLM, Qwen2.5-14B, Scikit-learn, SHAP, CycloneDX / SPDX, Syft, NVD / CISA KEV / OSV.dev, Cybersecurity

## TenderFlow
repo: Yash-Annapure/TenderFlow
category: AI Tender Response Agent
image: tenderflowoutside.png
new: yes

An AI agent that turns a raw government RFP into a structured, source-cited first draft, cutting tender drafting from days to hours. A six-node LangGraph state machine analyses requirements, retrieves company knowledge through pgvector semantic search, drafts each section with model-routed Claude calls, and scores the result across 7 quality modules before pausing for human review. PostgreSQL checkpointing means the human-in-the-loop cycles survive restarts. Built at Q-Hack Mannheim in 24 hours: a ~€25k consultant submission for roughly €100 in tokens.

### Tech
Python, FastAPI, LangGraph, Claude Opus / Sonnet / Haiku, Supabase, pgvector, PostgreSQL, React, Vite, python-docx, Agentic AI

## ATS
repo: ATS
category: Applicant Tracking System
image: atsimg.png
new: yes

An end-end automated Applicant Tracking System that sources candidates across GitHub, LeetCode, and StackOverflow using Legal API's. Uses Machine Learning algorithms for selection and features a live coding portal. Showcases proficiency in ETL data pipelines, ML, Full-stack (FastAPI/Streamlit), and DevOps (GitHub Actions)

### Tech
FastAPI, Pandas, Python, Streamlit, Scikit-learn, Machine Learning, GitHub CI/CD Actions, Data Science

## Gaming Data Crawler
repo: Data-Crawler
category: Gaming Data Analysis
image: hadoop.png
new: yes

A Python-based data crawler for gaming information, focused on scraping data from various gaming websites. ACADEMIC USE ONLY!

### Tech
SQL-lite, Docker, Hadoop, Apache Spark, TailScale, Distributed-Systems, Linux, Pandas, Web-Scraping, Crawlers, Data Science

## Mindwell
repo: MindWell
category: Offline AI Application
link: https://mirang.framer.ai/projects/mindwell
image: gemma.avif

An offline AI application focused on mental wellness and privacy-first interactions.

### Tech
Electron, React, TypeScript, TailwindCSS, Ollama, NSIS, Gemma3n

## StockScreener Agent
repo: Stock_screener_Agent
category: Local StockAnalyser AI Agent
link: https://mirang.framer.ai/projects/stockscreener
image: stockscreener.avif

A local AI agent designed to analyze stock market trends and provide screening data.

### Tech
Python, Pandas, YahooAPI, Agentic AI, Rich Text, CLI

## Electoral Dataset
category: Custom Dataset
link: https://mirang.framer.ai/projects/dataset
image: electoral.avif

A comprehensive custom dataset curated for electoral analysis and data science projects.

### Tech
Python, Data Engineering, Web Scraping, Data Cleaning, SQL

## MLOPS Pipeline
repo: End-to-End-MLOps-Pipeline
category: MLOPS Simulation
link: https://mirang.framer.ai/projects/mlops
image: Mlflow.avif

A complete simulation of an MLOps pipeline demonstrating CI/CD for machine learning models.

### Tech
MLflow, Docker, PostgreSQL, Machine Learning, GitHub CI/CD Actions
