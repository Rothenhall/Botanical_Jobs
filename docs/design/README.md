# Design

[mockup/](mockup) is the approved clickable mock-up, saved as the reference for how screens look and behave. Open `mockup/index.html` in a browser. It is plain HTML, CSS and JavaScript with its own sample data, separate from the app.

- **See every state**, at the bottom of the page, opens each screen in each condition: loading, empty, failed and so on.
- **Motion guide**, beside it, lists every movement with its timing.

Match it, but don't copy its code. Colours, sizes and timings are already in `frontend/src/styles/tokens.css`.

**Where the mock-up is out of date**
- It shows job sites (LinkedIn, Indeed, Naukri) in Profile, Pipeline and Needs Attention. They are parked. Leave them out.
- Some places say the default résumé is sent. The agent now writes a new one for each job.

**Rules from the product owner**
- The page itself doesn't scroll. Lists have pages. Pipeline columns, and the grid of formats, scroll inside their own box.
- The chrome ring is the agent's picture. Clicking it opens the chat from any page, and the page makes room.
- Dark only. Colour means something: amber needs you, red is stop, green is running or done.
- It works from 360 px phones to large desktops.
