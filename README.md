# The AI-DLC Factory

Maya leads a nine-stop tour of the AWS AI-driven development life cycle (AI-DLC v1). Her team has to send exactly one email when a parcel ships. What happens if the label prints before the parcel leaves, or two scanners report the same shipment?

![Maya and the team on the 3D assembly line](docs/cover.png)

## Watch the tour

Download [index.html](index.html), open it in a modern browser and press **Play**. The full presentation works offline, including the 3D factory, narration, captions and review documents. Only the external reference links need a connection.

For a meeting or a message, download a video. Both run **2 minutes 15 seconds** and include Maya’s English narration, optional captions and chapter markers.

| File | Best for | Size |
| --- | --- | --- |
| [Full HD video](The-AI-DLC-Factory.mp4) | Presenting on a large screen | 43.6 MB |
| [720p video](The-AI-DLC-Factory-720p.mp4) | Sharing a smaller copy | 14.6 MB |
| [English subtitles](The-AI-DLC-Factory.srt) | Players that need a separate caption file | 48 cues |

In the interactive version, press **Space** to pause or resume, **← / →** to change chapters, **M** to mute, **C** for captions and **F** for fullscreen. Open the review documents to inspect the team's decisions at each stage.

## Tour stops

| Start | Chapter | Decision |
| --- | --- | --- |
| 0:00 | The AI-DLC Factory | What counts as a shipped parcel? |
| 0:11 | The human review loop | Who can accept or revise AI proposals? |
| 0:29 | The work order | Which event should trigger an email? |
| 0:45 | The production plan | How do the two units of work identify the same shipment? |
| 0:59 | The assembly bench | How can two workers avoid claiming the same shipment? |
| 1:14 | The code review | How do retries avoid duplicate emails? |
| 1:31 | The inspection gate | What do simultaneous scans actually produce? |
| 1:45 | Production monitoring | When should the team pause the rollout? |
| 1:59 | The release record | Who checks the evidence and signs off? |

## Edit or rebuild

The [studio guide](studio/README.md) covers the Three.js scenes, interface, script, voice takes and timing. The [video guide](studio/video/README.md) explains how to render both MP4s and check the sync.

To rebuild the interactive presentation with the included audio and fallback frames, use Node.js 22 or 24 and npm.

```sh
cd studio
npm ci
npm run build
```

This writes `index.html` in the repository root. No build is needed to watch it.

## Sources and credits

This independent educational example uses a fictional team and simulated test results. The three phases follow the [AWS methodology](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) and [AI-DLC workflows v1.0.0](https://github.com/awslabs/aidlc-workflows/tree/v1.0.0#three-phase-adaptive-workflow). See the [generated documents reference](https://github.com/awslabs/aidlc-workflows/blob/v1.0.0/docs/GENERATED_DOCS_REFERENCE.md) for details.

Maya’s voice is synthetic, generated with Kokoro v1 using the British English `bf_emma` voice. The standalone page includes Three.js and Inter, with their license notices embedded.
