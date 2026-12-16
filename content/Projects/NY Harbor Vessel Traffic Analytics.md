---
title: NY Harbor Vessel Traffic Analytics
tags:
  - projects
  - big-data
  - spark
  - kafka
  - time-series
  - forecasting
  - anomaly-detection
  - auto-captured
draft: false
---
> A big data analytics web app (Vessel Watch) that cleans 112 million AIS position reports from New York Harbor with Spark, streams the live feed through Kafka, forecasts cargo ship and tanker arrivals a day ahead, and flags vessels that go silent or leave the shipping lanes.

## Quick Facts
- **Context:** AAI 627 Big Data Analytics for Engineering Design, Fall 2026 course project (Option 1: build a big data analytics app). Completed in December 2026 (feature freeze November 30).
- **Tech Stack:** Python 3.11 with uv, **Apache Spark 3.5** (PySpark batch and **Structured Streaming**, Java 17), **Apache Kafka 4.3** (one broker, KRaft, Docker), Parquet, **DuckDB**, pandas, **scikit-learn** (gradient-boosted trees, Poisson regression, random forest, isolation forest), **Streamlit** with pydeck and Altair, OpenRouter (chat assistant), **Azure VM** with Caddy (HTTPS), pytest
- **Data:** NOAA/BOEM MarineCadastre AIS archive (417 sampled days of 2023-2024, daily CSVs of about 1 GB each), the AISStream live WebSocket feed, and NOAA tide predictions for Sandy Hook
- **Links:** [GitHub Repo](https://github.com/engindenizdogu/vessel-watch) | [Live App](https://vessel-watch.northcentralus.cloudapp.azure.com) (offline when the VM is stopped) | [Project Plan](https://github.com/engindenizdogu/vessel-watch/blob/main/docs/PROJECT_PLAN.md)

## Overview and Problem
Ships broadcast AIS position reports every few seconds to minutes, producing a large, noisy, fast-moving dataset. The goal was one pipeline that cleans the historical archive and the live feed with the same Spark code and answers three questions: where every vessel is now, how many cargo ships and tankers will arrive from the sea in the next 24 hours, and which vessels went silent or left the shipping lanes. Related background: [[Apache Spark]], [[Stream Processing and Event Streaming]], [[Random Forest]], [[Correlation Drift Monitoring with Spark]].

```mermaid
flowchart LR
    N["NOAA AIS archive<br/>(417 days)"] --> B["Spark batch clean"]
    B --> P["Parquet by date"]
    P --> J["Batch jobs: gates, gaps,<br/>lanes, port stays"]
    J --> T["Forecast training<br/>(scikit-learn)"]
    W["NOAA tide predictions"] --> T
    L["AISStream live feed"] --> K["Kafka ais.raw"]
    R["Replay producer"] --> K
    K --> S["Spark Structured Streaming<br/>(clean + stateful gap rule)"]
    S --> V["Serving Parquet"]
    V --> D["DuckDB"]
    J --> D
    T --> D
    D --> U["Streamlit dashboard"]
```

![[vessel-watch-live-map.png]]
*The Live page: each vessel's latest position from the last 15 minutes (triangles moving, dots stopped), the gate lines in orange, and active alerts as red rings.*

## What I Built
- **Engineered** a resumable NOAA history pipeline that samples 30 random blocks of 14 consecutive days, then downloads, cleans and deletes one raw day at a time, so only about 1.4 GB of raw data is ever on disk. Result: **417 days (about 400 GB of CSV) cleaned to 111.8 million reports from 8,854 vessels** in about five hours on a laptop.
- **Implemented** one shared Spark cleaning module for history, live and replay data: crop to the harbor box, drop invalid MMSIs and impossible positions, null AIS "not available" codes (heading 511, speed 102.3, course 360), deduplicate, and drop position spikes whose implied speed from both neighbors exceeds 50 knots. Row counts are logged after each step.
- **Built** the streaming path: a live AISStream producer and a replay producer send the same schema to one Kafka topic (`ais.raw`, 3 partitions, keyed by MMSI so each vessel stays in order), and one Spark Structured Streaming job cleans each micro-batch once and runs the signal-gap rule per vessel with `applyInPandasWithState`, using an event-time timeout with a watermark because a gap is the absence of messages.
- **Designed** two explainable anomaly rules. A **signal gap** fires when a Class A vessel that was reporting regularly goes silent longer than the larger of a state minimum (10 min moving, 30 min stopped) and 8 times its median recent interval, skipping vessels near the box edge and feed outages; **319 learned shutdown spots** (berths where ferries and tour boats switch AIS off) hide routine silences. An **off-route** alert fires when a cargo ship or tanker under way enters a grid cell (about 560 by 420 m) where no such ship moved, in that cell or its 8 neighbors, during training (**3,792 lane cells**).
- **Trained** a day-ahead arrival forecast for inbound cargo ships and tankers at the sea-entrance gate (Sandy Hook to Rockaway Point, about 12 a day) per 3-hour bin: gradient-boosted trees, Poisson regression and a random forest, all with Poisson losses, using time-of-day, lags looked up by timestamp (the history has holes between blocks), and tide inputs. Each forecast's Poisson mean gives an 80% likely range.
- **Deployed** Kafka, the live producer, the streaming job and a five-page Streamlit dashboard (Overview, Live, Models, History, Data Dictionary, plus a chat assistant that answers only from a project briefing) as four self-restarting services on one **2 vCPU, 4 GB Azure VM** behind HTTPS. Covered by **143 pytest tests**.

![[vessel-watch-live-forecast.png]]
*Live page: the next 24 hours of forecast arrivals with the likely range (blue band) beside the last day's actual counts.*

![[vessel-watch-live-alerts.png]]
*Live page: the alert feed of signal gaps and off-route ships from the last 24 hours; clicking a row follows that vessel on the map.*

## Key Results and Impact
- Reached the noise floor on the forecast: the random forest's error is **0.96 ships per 3-hour bin** on 94 held-out days, 3% below the time-of-day average (0.99) and far below same-time-last-week (1.30). Arrivals are random enough that even a perfect mean forecast would be off by about 0.97.
- Held the edge out of sample: the random forest beat the time-of-day average in **6 of 7** rolling-origin test blocks, and on live-feed weeks it never trained on (November 12 to 30, 2026: 0.86 vs. 0.89). Its likely ranges held **94%** of actual counts on the test days and 94 to 95% on the live weeks, so they are calibrated.
- Found the one input that beat the time-of-day profile: inbound cargo ships and tankers peak **1.5 to 2.5 hours before high water** at Sandy Hook (12% of arrivals in that hour of the tidal cycle vs. about 7.5% elsewhere; tankers 16%), as deep-draft ships ride the rising tide through Ambrose Channel. Adding tides lowered the random forest's error by about 1.6%.

![[vessel-watch-models-forecast.png]]
*Models page: the three models against the baselines on the held-out test days, and the forecast against actual arrivals.*

- Validated batch and streaming against each other: replaying 14 archived days through Kafka and the streaming job reproduced **1,405 of 1,407** batch signal gaps (the other 2 would have fired after the data ended), and the streaming off-route check matched batch row for row.
- Measured the detectors without labels by planting anomalies in held-out days: they caught **95% of silences of 30 minutes or more** and **78% of 2 km detours** from the lanes, at about 34 gap alerts a day on normal traffic (an upper bound on false alerts) and 0.48 off-route alerts a day. An isolation forest given the same alert budget caught only **0 to 4%** of the gaps and none of the detours.

![[vessel-watch-models-anomaly.png]]
*Models page: detection rates on planted anomalies and alert rates on normal traffic, with the isolation forest comparison.*

- Estimated port stays from 5,111 sea-entrance arrivals: median **33 hours for cargo ships and 44 hours for tankers**, using a Kaplan-Meier estimate for the 14% still in port when their block ended.

![[vessel-watch-history.png]]
*History page: the harbor at any time on an archived day (with Play), vessels per hour, and port stays.*

## Core Learnings
- Calibrate definitions on data, not intuition: the declared navigational status was unreliable (most "under way" gaps were vessels doing under 1 knot), so the gap rule uses speed instead.
- Most "anomalies" in raw AIS are expected behavior; learning where vessels routinely go silent mattered more than a tighter threshold.
- Pick the target, bin size and metric together: terminal arrivals were too sparse (0.28 an hour), and hourly MAE rewards always forecasting zero, so the forecast moved to sea-entrance crossings per 3-hour bin.
- Beat the right baseline and know the floor: the time-of-day average, not seasonal naive, is the real bar, and a 3% gain is close to the best a Poisson count allows. Doing better would need per-ship information (reported ETA, pilot bookings), not a bigger model.
- Domain features beat model complexity: the tidal cycle drifts about 50 minutes a day against the clock, so no time-of-day profile can see it.
- Without labels, test detectors by injecting anomalies and compare against a generic unsupervised baseline: the isolation forest flagged unusual combinations, not the behavior that was asked about.
- Keep one code path for batch and streaming and use replay as the integration test; Spark does not keep Kafka's order through shuffles, so every rule sorts by the report's own timestamp.
- Right-size the stack: after aggregation the forecast data is a few thousand bins, so scikit-learn beats Spark MLlib, and a FastAPI layer and an alerts topic were dropped because nothing read them.

---
*Related:* [[Projects/index|Projects MOC]] | [[Apache Spark]] | [[Stream Processing and Event Streaming]] | [[Random Forest]]
