import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import "swiper/css";
import "animate.css";

// ✅ Import images from assets
import slide from "../../assets/background.png";
import slide1 from "../../assets/background1.png";
import slide2 from "../../assets/background2.png";


const slides = [
  {
    title: "The Best Schooling System",
    text: "Providing a nurturing environment that encourages learning, creativity, and growth for every student.",
    button: "Explore More",
    image: slide,
  },
  {
    title: "Expert And Professionals Teachers",
    text: "Our dedicated teachers inspire and guide students to achieve their full potential academically and personally.",
    button: "Explore More",
    image: slide1,
  },
  {
    title: "Facilities",
    text: "Modern classrooms, science labs, libraries, and sports facilities designed to enhance student learning and development.",
    button: "Explore More",
    button: "Our Facilities",
    image: slide2,
  },
];

export default function HeroSlider() {
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{ delay: 4000, disableOnInteraction: false }}
      loop
      className="w-full h-screen"
    >
      {slides.map((slide, index) => (
        <SwiperSlide key={index}>
          <div
            className="w-full h-screen bg-cover bg-center relative mt-39"
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/30"></div>

            {/* Content */}
            <div className="relative z-10 h-full flex items-center ">
              <div className="ml-4 md:ml-[7%] max-w-xl animate__animated animate__backInRight">
                <h1 className="text-4xl md:text-6xl font-bold mb-4 text-white leading-tight  mt-20 ">
                  {slide.title}
                </h1>

                <p className="text-white mb-6 text-lg">
                  {slide.text}
                </p>

                <button className=   "   from-sky-500 to-indigo-500  bg-gradient-to-r  rounded-3xl   text-white px-6 py-3  transition ">
                  {slide.button}
                </button>
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
