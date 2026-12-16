import img from "./assets/image2.jpg"
import ProgressiveBlur from "./components/progressive-blur"

export default function App(){
  return <div className="relative w-full h-screen">
    <img src={img} className="absolue z-0 aspect-square object-cover w-full h-full" alt="bg"/>
    <ProgressiveBlur edge="bottom" size={500} maxBlur={20} fixed/>
    <ProgressiveBlur edge="top" size={100} maxBlur={30} fixed/>
  </div>
}