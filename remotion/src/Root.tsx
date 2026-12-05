import React from "react";
import { Composition, staticFile } from "remotion";
import { Short, ShortProps } from "./Short";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={300}
    defaultProps={{ id: "001-aasmaan-blue", timeline: null } as ShortProps}
    calculateMetadata={async ({ props }) => {
      const res = await fetch(staticFile(`${props.id}/timeline.json`));
      const timeline = await res.json();
      return {
        durationInFrames: Math.ceil(timeline.duration * FPS),
        props: { ...props, timeline },
      };
    }}
  />
);
