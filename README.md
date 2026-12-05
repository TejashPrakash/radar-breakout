# Undervisited Radar — breakout ranker

A dependency-free Node.js program that reads one Roblox snapshot JSON file and
ranks the games likeliest to reach 100,000 total visits in the following month.
It scores each game under 25,000 visits by its log-visit trend, day-over-day
consistency, spike concentration and recent acceleration, then writes the top
ten ids as `{"ranked": [...]}`.

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-undervisited-radar-rank-the-next-3384a9d4.svg)](https://make.fun/bounty/u-janzen-madsen-2-undervisited-radar-rank-the-next-3384a9d4)

[![rank](https://make.fun/badge/u-janzen-madsen-2-undervisited-radar-rank-the-next-3384a9d4/TejashPrakash/radar-breakout/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-undervisited-radar-rank-the-next-3384a9d4/leaderboard)

[![reward](https://make.fun/badge/u-janzen-madsen-2-undervisited-radar-rank-the-next-3384a9d4/TejashPrakash/radar-breakout/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-undervisited-radar-rank-the-next-3384a9d4)
