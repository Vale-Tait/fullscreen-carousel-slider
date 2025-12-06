gsap.registerPlugin(CustomEase, SplitText);

CustomEase.create(
  'hop',
  'M0,0C0.071,0.505 0.192,0.726 0.318,0.852 0.45,0.984 0.504,1 1,1'
);

const carouselSlides = [
  { title: 'Feast of Color', image: 'carousel/slider_img_1.jpg' },
  { title: 'The Matador', image: 'carousel/slider_img_2.jpg' },
  { title: 'Final Plea', image: 'carousel/slider_img_3.jpg' },
  { title: 'Old Philosopher', image: 'carousel/slider_img_4.jpg' },
  { title: 'Evening Waltz', image: 'carousel/slider_img_5.jpg' },
];

let carousel, carouselImages, prevBtn, nextBtn;

let currentIndex = 0;
let carouselTextElements = [];
let splitTextInstances = [];
let isAnimating = false;

const initCarousel = function () {
  carousel = document.querySelector('.carousel');
  carouselImages = document.querySelector('.carousel-images');
  prevBtn = document.querySelector('.prev-btn');
  nextBtn = document.querySelector('.next-btn');

  createCarouselTitles();
  createInitialSlide();
  bindCarouselControls();

  document.fonts.ready.then(() => {
    splitTitles();
    initFirstSlide();
  });
};

const createCarouselTitles = function () {
  carouselSlides.forEach(slide => {
    const slideTitleContainer = document.createElement('div');
    slideTitleContainer.classList.add('slide-title-container');

    const slideTitle = document.createElement('h1');
    slideTitle.classList.add('title');
    slideTitle.textContent = slide.title;

    slideTitleContainer.appendChild(slideTitle);
    carousel.appendChild(slideTitleContainer);

    carouselTextElements.push(slideTitleContainer);
  });
};

const createInitialSlide = function () {
  const initialSlideImgContainer = document.createElement('div');
  initialSlideImgContainer.classList.add('img');

  const initialSlideImg = document.createElement('img');
  initialSlideImg.src = carouselSlides[0].image;

  initialSlideImgContainer.appendChild(initialSlideImg);
  carouselImages.appendChild(initialSlideImgContainer);
};

const splitTitles = function () {
  carouselTextElements.forEach(slide => {
    const slideTitle = slide.querySelector('.title');
    const splitText = new SplitText(slideTitle, {
      type: 'words',
      wordsClass: 'word',
    });
    splitTextInstances.push(splitText);
    gsap.set(slideTitle, { opacity: 1 });
  });
};

const bindCarouselControls = function () {
  nextBtn.addEventListener('click', () => {
    if (isAnimating) return;
    currentIndex = (currentIndex + 1) % carouselSlides.length;
    animateSlide('right');
  });

  prevBtn.addEventListener('click', () => {
    if (isAnimating) return;
    currentIndex =
      (currentIndex - 1 + carouselSlides.length) % carouselSlides.length;
    animateSlide('left');
  });
};

const initFirstSlide = function () {
  const initialSlideWords = carouselTextElements[0].querySelectorAll('.word');
  gsap.to(initialSlideWords, {
    filter: 'blur(0px)',
    opacity: 1,
    duration: 2,
    ease: 'power3.out',
  });
};

const updateActiveTextSlide = function () {
  carouselTextElements.forEach((slide, index) => {
    if (index !== currentIndex) {
      const words = slide.querySelectorAll('.word');
      gsap.to(words, {
        filter: 'blur(75px)',
        opacity: 0,
        duration: 2.5,
        ease: 'power1.out',
        overwrite: true,
      });
    }
  });

  const currentwords =
    carouselTextElements[currentIndex].querySelectorAll('.word');
  gsap.to(currentwords, {
    filter: 'blur(0px)',
    opacity: 1,
    duration: 2,
    ease: 'power3.out',
    overwrite: true,
    onComplete: () => {
      gsap.set(currentwords, {
        filter: 'blur(0px)',
        opacity: 1,
      });
    },
  });
};

const animateSlide = function (direction) {
  if (isAnimating) return;
  isAnimating = true;

  const viewportWidth = window.innerWidth;
  const slideOffset = Math.min(viewportWidth * 0.5, 500);

  const currentSlide = carouselImages.querySelector('.img:last-child');
  const currentSlideImage = currentSlide.querySelector('img');

  const newSlideImgContainer = document.createElement('div');
  newSlideImgContainer.classList.add('img');
  const newSlideImg = document.createElement('img');
  newSlideImg.src = carouselSlides[currentIndex].image;

  gsap.set(newSlideImg, {
    x: direction === 'left' ? -slideOffset : slideOffset,
  });

  newSlideImgContainer.appendChild(newSlideImg);
  carouselImages.appendChild(newSlideImgContainer);

  gsap.to(currentSlideImage, {
    x: direction === 'left' ? slideOffset : -slideOffset,
    duration: 1.5,
    ease: 'hop',
  });

  gsap.fromTo(
    newSlideImgContainer,
    {
      clipPath:
        direction === 'left'
          ? 'polygon(0% 0%,0% 0%,0% 100%,0% 100%)'
          : 'polygon(100% 0%,100% 0%,100% 100%,100% 100%)',
    },
    {
      clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',
      duration: 1.5,
      ease: 'hop',
      onComplete: () => {
        cleanupCarouselSlides();
        isAnimating = false;
      },
    }
  );

  gsap.to(newSlideImg, {
    x: 0,
    duration: 1.5,
    ease: 'hop',
  });

  updateActiveTextSlide();
};

const cleanupCarouselSlides = function () {
  const imgElements = carouselImages.querySelectorAll('.img');
  if (imgElements.length > 1) {
    for (let i = 0; i < imgElements.length - 1; i++) {
      imgElements[i].remove();
    }
  }
};

document.addEventListener('DOMContentLoaded', initCarousel);
