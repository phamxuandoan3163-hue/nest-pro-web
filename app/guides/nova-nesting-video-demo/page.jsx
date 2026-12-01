import VideoDemo, { videoMetadata } from "../video-demo";
import { VIDEO_DEMOS } from "../video-demos";
const demo = VIDEO_DEMOS.find(a=>a.slug==="nova-nesting-video-demo");
export const metadata = videoMetadata(demo);
export default function Page(){return <VideoDemo demo={demo}/>;}
