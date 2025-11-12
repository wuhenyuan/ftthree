#!/usr/bin/env node

import puppeteer from 'puppeteer';

const DEFAULT_SAMPLE_COUNT = 600;
const DEFAULT_WARMUP = 120;

function parseArgs() {
  const [, , ...argv] = process.argv;
  const args = new Map();

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const value = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args.set(key, value);
    } else {
      args.set('url', token);
    }
  }

  return {
    url: args.get('url') || process.env.VEGETATION_BENCH_URL || 'http://localhost:3000',
    warmupFrames: Number(args.get('warmup') || DEFAULT_WARMUP),
    sampleFrames: Number(args.get('samples') || DEFAULT_SAMPLE_COUNT),
    headless: args.get('headless') !== 'false',
  };
}

async function collectMetrics(page, warmupFrames, sampleFrames) {
  await page.waitForFunction(() => typeof window.requestAnimationFrame === 'function');

  return await page.evaluate(
    (warmup, samples) => {
      function readStats() {
        const globalStats = window.__VEGETATION_STATS__;
        if (globalStats && typeof globalStats === 'object') {
          return {
            instanceCount: globalStats.instanceCount ?? null,
            visibleCount: globalStats.visibleCount ?? null,
            drawCalls: globalStats.drawCalls ?? null,
          };
        }

        const renderer = window.viewer3d?.renderer;
        if (renderer && renderer.getStats) {
          const stats = renderer.getStats();
          return {
            instanceCount: stats.instanceCount ?? null,
            visibleCount: stats.visibleCount ?? null,
            drawCalls: stats.drawCalls ?? null,
          };
        }

        return { instanceCount: null, visibleCount: null, drawCalls: null };
      }

      const frameTimes = [];
      let lastTime = performance.now();

      return new Promise((resolve) => {
        let frame = 0;

        function loop() {
          const now = performance.now();
          const delta = now - lastTime;
          lastTime = now;

          if (frame >= warmup) {
            frameTimes.push(delta);
          }

          frame += 1;

          if (frame < warmup + samples) {
            window.requestAnimationFrame(loop);
          } else {
            const stats = readStats();
            resolve({ frameTimes, stats });
          }
        }

        window.requestAnimationFrame(loop);
      });
    },
    warmupFrames,
    sampleFrames,
  );
}

function summarize(frameTimes) {
  const sorted = [...frameTimes].sort((a, b) => a - b);
  const sum = frameTimes.reduce((acc, v) => acc + v, 0);
  const avg = sum / frameTimes.length;
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const fps = 1000 / avg;

  return {
    samples: frameTimes.length,
    avgFrameMs: avg,
    p95FrameMs: p95,
    fps,
  };
}

async function main() {
  const options = parseArgs();
  console.log('[bench] Launching browser:', options);

  const browser = await puppeteer.launch({ headless: options.headless });
  const page = await browser.newPage();

  await page.goto(options.url, { waitUntil: 'networkidle2' });

  const { frameTimes, stats } = await collectMetrics(
    page,
    options.warmupFrames,
    options.sampleFrames,
  );

  await browser.close();

  const summary = summarize(frameTimes);
  console.log('\n=== Vegetation Benchmark ===');
  console.log(`URL: ${options.url}`);
  console.log(`Samples: ${summary.samples}`);
  console.log(`Average frame: ${summary.avgFrameMs.toFixed(2)} ms`);
  console.log(`95th percentile: ${summary.p95FrameMs.toFixed(2)} ms`);
  console.log(`Estimated FPS: ${summary.fps.toFixed(2)}`);
  console.log('Stats snapshot:', stats);
}

main().catch((error) => {
  console.error('[bench] Failed to run benchmark:', error);
  process.exitCode = 1;
});

