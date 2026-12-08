# AI Pet Detective

This branch contains a reproducible, local benchmark of VisionPsy2 490M and
850M for counting dogs and describing their layout in single images.

The repository also contains an experimental video and camera pipeline for dog
detection, tracking and activity reporting. This benchmark does not validate
persistent identity, video tracking or activity recognition.

## Single-frame VisionPsy2 benchmark

The benchmark sends one JPEG at a time to a local llama.cpp server and checks
the visible dog count and layout against manual annotations.

### Development set and selected demo

| Model | Count and layout correct | Count correct |
| --- | ---: | ---: |
| VisionPsy2 490M | 0/12 | 10/12 |
| VisionPsy2 850M | 5/12 | 10/12 |

The same 12 JPEGs were tested three times per configuration. VisionPsy2 850M
missed all seven overlap cases. A separate run on the five selected examples
returned 5/5. The selected examples were drawn from the 12-frame set.

### Reproduce locally

1. Use Node.js 22, FFmpeg 8.1.2 and [llama.cpp b11938, commit
   `19cce6919`](https://github.com/ggml-org/llama.cpp/releases/tag/b11938).
   Put `ffmpeg` and `llama-server` on your PATH, or set `FFMPEG` and
   `LLAMA_SERVER` to their executables. Place the GGUF weights and matching
   projectors listed in the [benchmark details](docs/SINGLE_FRAME_DEMO_REPORT.md#models-and-runtime)
   in `models/`.
2. From the project root, fetch the two Wikimedia source files or place
   matching copies at the paths below. The extractor checks the video and
   JPEG checksums.

   ```bash
   mkdir -p data/captures
   curl --fail --location \
     'https://upload.wikimedia.org/wikipedia/commons/transcoded/7/7d/Two_poodles_playing.ogv/Two_poodles_playing.ogv.480p.vp9.webm' \
     --output data/captures/Two_poodles_playing.480p.webm
   curl --fail --location \
     'https://upload.wikimedia.org/wikipedia/commons/5/5a/Puppiesplaying-tokyoarea-jan7-2020.webm' \
     --output data/captures/Puppiesplaying-tokyoarea-jan7-2020.webm
   node benchmarks/single-frame/extract.mjs
   ```

3. Start each model in a separate terminal, from the project root.

   ```bash
   # Terminal 1
   bash benchmarks/single-frame/serve.sh 490M
   # Terminal 2
   bash benchmarks/single-frame/serve.sh 850M
   ```

4. Once both servers respond, run the full CPU comparison and the selected
   examples.

   ```bash
   node benchmarks/single-frame/run.mjs 18904 visionpsy2-490m cpu
   node benchmarks/single-frame/run.mjs 18902 visionpsy2-850m
   node benchmarks/single-frame/run.mjs 18902 visionpsy2-850m demo
   ```

The runner writes JSON results under `data/reports/single-frame-benchmark/`.
The [benchmark details](docs/SINGLE_FRAME_DEMO_REPORT.md) include frame
provenance and licenses, timestamps, expected and actual answers, the JSON
schema and the archived benchmark outputs.

### Held-out benchmark (48 photographs)

The [held-out report](docs/SINGLE_FRAME_HOLDOUT_REPORT.md) compares both models
on 48 new public photographs. Each group has 12 images showing zero dogs,
one dog, two separated dogs or two overlapping dogs. The development JPEGs and the
five selected examples are separate. The [manifest](benchmarks/single-frame/holdout/manifest.json)
records source links, licenses, checksums and the manually annotated answers.

| Model | Count correct | Count and layout correct | False positives on negatives | Median latency |
| --- | ---: | ---: | ---: | ---: |
| VisionPsy2 490M | 43/48 | 2/47 | 4/12 | 691 ms |
| VisionPsy2 850M | 45/48 | 36/47 | 2/12 | 1,051.5 ms |

One image has no unambiguous layout annotation. VisionPsy2 850M got 12/12
separated pairs and 7/12 overlapping pairs correct on both fields. Both models
counted correctly in 35/36 photos that contained dogs; the count-only gain on
this set came from two fewer false positives on the 12 no-dog controls.

Use the same Node.js, FFmpeg and CPU model servers described above. From the
project root, run the two models sequentially for comparable latency.

```bash
node benchmarks/single-frame/holdout/prepare.mjs
node benchmarks/single-frame/holdout/run.mjs 18904 visionpsy2-490m
node benchmarks/single-frame/holdout/run.mjs 18902 visionpsy2-850m
node benchmarks/single-frame/holdout/summarize.mjs
```

Preparation fetches missing files from Wikimedia Commons and verifies source
and JPEG hashes. Prompts, schema and annotations are checked against the
frozen hashes before inference. The runner writes full JSON results to
`data/reports/single-frame-holdout/`.

The runner is independent of Moment Lens, whose existing configuration uses
VisionPsy-Nano 460M variants. Temporal Studio is a separate video experiment.
Video tracking and persistent identity have not been validated.

## What is included

- YOLO-backed dog detector (optional) and deterministic JSON replay detector
- optional QVAC ONNX/YoloV10 worker adapted from TwinPaws without collapsing the two dogs into one class
- lightweight IoU/centroid multi-object tracker, including identity assignment
- state machine for resting, walking, playing, sofa visits and interactions
- SQLite event store, session metrics and JSON reporting
- QVAC OpenAI-compatible semantic adapter, disabled safely unless configured
- FastAPI dashboard/API and a complete synthetic demo

## Quick start

Requires Python 3.11+.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e '.[vision,dashboard]'
petdetective demo
petdetective report --session demo-session
petdetective dashboard
```

The demo creates `data/pet_detective.db` and `data/reports/demo-session.json`.
Open `http://127.0.0.1:8000` for the dashboard.

The dashboard starts with a single source chooser: **Camera live** (camera 0
on the computer running the dashboard), **Carica video** (MP4, MOV, M4V, AVI
or MKV) or **Link YouTube**. Each choice uses the same live state/event panel
and report. A local upload is replayed in sync with analysis; YouTube is shown
in its embedded player while its stream is analysed locally. Motion/tracking
runs on every frame. Optional QVAC vision is triggered at activity changes,
with the selected interval acting only as a safety check during long,
unchanging scenes.

## VisionPsy Live Studio

The polished recording interface lives in `qvac-worker/`. It keeps the same
analysis and timeline for three interchangeable sources: the Mac camera, a
video selected with the native file picker, or a public YouTube recording
resolved from its URL. YouTube media is proxied through the local server so the
frames remain available to the detector instead of being trapped in a
cross-origin embed.

```bash
pip install -e '.[youtube]'
cd qvac-worker
npm install
npm run setup:models
npm run studio
```

Open `http://127.0.0.1:8790`. The studio combines YOLOv10m on `@qvac/onnx`, an
appearance-assisted tracker, RTMPose AP-10K dog keypoints, local MediaPipe face
and hand cues, and the existing local VisionPsy endpoint. VisionPsy receives a
short chronological evidence sheet and grounded detector facts. The UI retains
the full session history and creates a final narrative popup when a recording
ends.

The narrative vocabulary covers visible posture and locomotion, object
manipulation, person-person, person-animal, animal-animal and subject-object
interactions, plus conservative hand and facial gestures. Specific claims such
as biting, eating, drinking, sleeping, urinating and defecating require stronger
multi-frame evidence. The application does not turn body language into a
certain emotion or infer aggression from mouth contact.

On macOS, QVAC requests Core ML for the detector and animal pose models. The
studio continues with deterministic detection and tracking if the semantic
endpoint is temporarily unavailable. Model files and local runtime data are
excluded from Git.

## Real video or camera

```bash
petdetective analyze --source /path/to/dogs.mp4 --session morning-01
# or
petdetective analyze --source 0 --session living-room-live
```

Copy `config/dogs.example.json` to `config/dogs.json` to configure stable dog
names, a normalized sofa zone and an optional measured pixel-to-metre
calibration:

```bash
petdetective --config config/dogs.json analyze --source /path/to/dogs.mp4 --session morning-01
```

`pixels_per_metre` stays unset until it is measured for the specific camera.
Reports always include `distance_px`; calibrated sessions also include
`distance_m` and `calibrated: true`.

### YouTube

Public YouTube videos and live streams can be analysed without downloading the
full video. Install the optional resolver, then pass the normal URL as the
source:

```bash
pip install -e '.[vision,youtube]'
petdetective analyze --source 'https://www.youtube.com/watch?v=DCoYgADsmts' --session youtube-test
```

The stream is resolved when processing begins, so it may fail for private,
age-restricted, region-restricted, or otherwise unavailable videos. A YouTube
live is processed as a live source; it cannot offer an accurate completion
percentage or seekable event playback.

To use the QVAC detector worker instead of Ultralytics, install its dependencies,
start it with the YOLOv10 ONNX model, then select the backend:

```bash
cd qvac-worker && npm install
npx bare detector.mjs 8795 ../models/yolov10m.onnx
petdetective analyze --source 0 --session living-room --detector qvac
```

`analyze` needs the optional `vision` dependencies. Ultralytics COCO detects
the `dog` class; label the two tracks once in `config/dogs.example.json` (copy
to `config/dogs.json`) or allow the first two tracks to be named automatically.
For reliable individual identity, the next production step is a small,
owner-specific ReID classifier trained with photos of both dogs.

## QVAC semantic enrichment

The adapter speaks the OpenAI-compatible endpoint exposed by a local QVAC
server. It is deliberately isolated from tracking so an unavailable model never
stops recording.

```bash
export QVAC_ENDPOINT=http://127.0.0.1:11434/v1/chat/completions
export QVAC_MODEL=my-vision-model
petdetective analyze --source /path/to/dogs.mp4 --qvac
```

At most one representative frame per configured interval is sent to the local
endpoint, with a request for strict JSON (`activity`, `description`,
`confidence`). Confirm the actual installed QVAC vision model and endpoint
before enabling it; QVAC's public SDK is currently JavaScript/TypeScript, so
this Python bridge uses its documented OpenAI-compatible local server instead
of claiming a nonexistent Python SDK.

## Architecture

```text
camera/video -> detector -> tracker -> behaviour state machine -> SQLite
                              |                 |                    |
                              |                 +--> metrics/report  +--> API/dashboard
                              +--> selected frames -> QVAC local vision -> semantic events
```

All timestamps are stored in UTC ISO-8601 form. Distances are in pixels until a
floor calibration is supplied; this prevents reporting invented metres.
