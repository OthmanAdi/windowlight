# Windowlight

**[Play Windowlight](https://othmanadi.github.io/windowlight/)** · [Watch the 58-second demonstration](https://youtu.be/8k87FrG866M)

You can steer a beam of light by moving a browser window. Get it from the little lamp on the pier to the lighthouse across the water.

[![Moving a second window steers the reflection toward the lighthouse](media/windowlight.webp)](https://othmanadi.github.io/windowlight/)

## Try the window trick

1. On a desktop, open Lost Inlet and select **Lift mirror into a window**.
2. Grab the new window by its title bar. Move it slowly upward. The light follows the glass.
3. When the lighthouse wakes up, dock the mirror and try the northern crossing.

Keep both windows on the same display at the same browser zoom. Some browsers open a tab or restrict pop-ups. Choose **Move** to drag the mirror inside the scene instead. On a phone you can solve the first crossing with two taps on the dial. Use **Turn** to drag sideways, or focus a mirror and press the arrow keys to turn a single degree. Shift plus an arrow turns five degrees. The lightbulb shows a hint. Audio starts when you turn it on.

## What OpenUI does

Open the **OpenUI** button while you play. The text is the current state of the puzzle. Edit a value and select **Play route**. Or copy a link with your own puzzle in the URL fragment. Try this one.

```text
root = Harbor("Glass Bay", "aurora", [beam, a, b, tower])
beam = Beacon("ice")
a = Mirror(1, 320, 236, 19)
b = Mirror(2, 742, 478, 146)
tower = Tower()
```

[OpenUI Lang](https://www.openui.com/docs/openui-lang/syntax) defines the game surface. One component library supplies the schema for the parser and the React renderer. Harbor mounts the scene. Beacon sets the light. Each Mirror mounts a real control with its own position and angle. Tower receives the beam. In the two-window mode, React renders one of those controls into a second same-origin window. Moving that window changes its coordinates in the program.

The three built-in routes start with [recorded outputs](src/maps) from a local Qwen 2.5 3B model. I constrained the layout with a route blueprint. The browser normalizes the title spacing and updates the coordinates and angles as you play. The hosted version works without inference, a server account or an API key. **Remix** uses local randomness. There is also a separate local model path below.

The recorded demo shows two live Chromium viewports composited at their measured desktop positions, with browser chrome cropped, a pointer cue and an outline around the second viewport. The beam and win state come from the running game. The score uses the same original Web Audio instruments as the game.

## Make your own crossing

Use Node.js 22.12 or later and npm.

```sh
npm ci
npm test
npm run dev
```

Open the address printed by Vite. With [Ollama](https://ollama.com/) running and `qwen2.5:3b` installed, a second terminal can generate another crossing.

```sh
node tools/route.mjs "A stormy cove named After Midnight. Three mirrors and a rose lamp."
```

The command asks the local model for a constrained puzzle plan, converts it to OpenUI Lang, validates it and prints a playable link. The horizontal lanes keep the mirrors separated. Set `WINDOWLIGHT_URL` to the address of your running copy if it differs from localhost port 5173. To reproduce the original blueprint experiment, run `npm run compose` with a fresh output directory. Generated results vary by model and runtime.

![Two reflections over Northern Lantern](media/northern-lantern.jpg)

## How the puzzle works

The lamp points at the first mirror. In screen coordinates a mirror with tangent angle θ reflects an incoming direction α into 2θ − α. The outgoing ray needs to pass within the next mirror's circular catch area in the forward direction. A catch snaps to the center so the next reflection starts in a stable place. Mirrors have to be reached in order. This is a forgiving puzzle model, with finite tolerances.

The extra window supplies a real screen position. The game accounts for each window's border and title bar before projecting its center onto the 1200 × 700 stage. The mirror stays within its lane. Large browser sidebars, mixed scaling across displays or unusual window managers can shift alignment.

## Verify the build

```sh
npm run build
npm run preview -- --port 5849 --host 127.0.0.1
# In another terminal, with Google Chrome installed
npm run test:browser -- http://127.0.0.1:5849/
```

The checks solve the three crossings, move an actual popup, test phone taps and the blocked-popup path, reject invalid programs and exercise the editor. Set `BROWSER_CHANNEL=msedge` to test with Microsoft Edge.

Canvas artwork and the music are drawn and synthesized in code. The app stores completed crossings in local storage. Shared links contain only the route. No microphone, camera, tracking service or screenshot access is required.

Built by [Othman Adi](https://github.com/OthmanAdi) for the [OpenUI Buildathon](https://www.burnthechat.com/), with AI-assisted programming and testing. The interface uses Fraunces and DM Sans through Fontsource.
