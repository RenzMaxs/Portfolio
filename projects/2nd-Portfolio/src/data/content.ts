/*
  What this file does:
  THIS IS THE ONE FILE YOU EDIT to change the text, lists and settings of your website.
  Every section of the site reads its data from here, so you never touch the section code.

  How to edit (for beginners):
  - Text goes inside quotes:                           "like this"
  - A list goes inside square brackets:                ["HTML", "CSS"]   (items are separated by commas)
  - A group of named values goes inside curly braces:  { title: "Calculator" }
  - Anything after // on a line is a comment. The computer ignores it.
  - A placeholder looks like [ADD YOUR NAME]. Replace the WHOLE thing, including the square brackets.
  - Lines that say EDIT ME are the ones you are expected to change.
  - Save the file with Ctrl + S. The browser updates by itself.
*/

// "import type" brings in the SHAPE of our data (it is described in types.ts).
// It is only used for checking mistakes. It adds nothing to the website.
import type { SiteContent } from "./types";

// "export" lets other files use this value. "const" means the name "content" cannot be re-assigned.
// ": SiteContent" asks TypeScript to check that our data matches the shape in types.ts.
export const content: SiteContent = {
  // Your GitHub username. It is used to show live info about your public repositories.
  github: {
    username: "renzmaxs",
  },

  // ---------------------------------------------------------------------------
  // HOME section
  // ---------------------------------------------------------------------------
  profile: {
    fullName: "Rensford Dave Macas",
    dreamJob: "Full-Stack Software Developer",

    // Your profile picture. The file must be inside the "public" folder.
    // EDIT ME: put your photo in public/images/profile/ and change src to its path,
    // for example "images/profile/me.jpg" (no slash at the start).
    picture: {
      src: "images/profile/me.jpg",
      alt: "Profile picture of Rensford Dave Macas (a placeholder until you add your own photo)",
    },

    // 2 to 3 short sentences about this website. EDIT ME if you want different words.
    siteDescription:
      "This is my personal portfolio website. Here you can see my projects, my skills, my certificate, and my hobbies. It is built with React and TypeScript, and it works without a back-end.",

    // The badges on the Home section. EDIT ME: add or remove languages.
    languages: ["HTML", "CSS", "JavaScript", "Python"],
  },

  // ---------------------------------------------------------------------------
  // ABOUT ME file. These fields are blank on purpose.
  // EDIT ME: replace each placeholder (including the square brackets).
  // ---------------------------------------------------------------------------
  about: {
    name: "Rensford Dave Macas",
    age: "19",
    program: "Bachelor of Science in Information Technology",
    description:
      "I'm a curious and hardworking BSIT student who enjoys learning about technology, coding, networking, and solving problems. I enjoy playing games, listening to music, watching movies and anime, and spending time with friends. I'm friendly, chill, open-minded, and ambitious, always willing to learn new things, improve myself, and take on new challenges.",
  },

  // ---------------------------------------------------------------------------
  // SKILLS
  // "level" is a number from 0 to 10, and it is YOURS to set.
  // They all start at 0 on purpose, so nothing is invented for you.
  // EDIT ME: change each level, for example level: 7
  // "icon" picks the picture: "message", "code", "users" or "gamepad".
  // The Skills number on the About Me card is counted from this list automatically.
  // ---------------------------------------------------------------------------
  skills: [
    { id: "communication", name: "Communication", level: 7, icon: "message" },
    { id: "programming", name: "Programming", level: 8, icon: "code" },
    { id: "leadership", name: "Leadership", level: 6, icon: "users" },
    { id: "gaming", name: "Gaming", level: 10, icon: "gamepad" },
  ],

  // ---------------------------------------------------------------------------
  // PROJECTS (the Projects number on the About Me card is counted from this list)
  // ---------------------------------------------------------------------------
  projects: [
    {
      id: "calculator",
      title: "Calculator",
      description:
        "A simple calculator. Tap the numbers and the operators, then press = to see the answer. It remembers your last calculation. First built with HTML, CSS and JavaScript, then rebuilt in React and TypeScript for this site.",
      tech: ["React", "TypeScript", "CSS", "localStorage"],
      kind: "calculator",
    },
    {
      id: "rock-paper-scissors",
      title: "Rock Paper Scissors",
      description:
        "Play against the computer. Pick rock, paper or scissors and see if you win, lose or tie. Your score is saved in the browser. First built with HTML, CSS and JavaScript, then rebuilt in React and TypeScript for this site.",
      tech: ["React", "TypeScript", "CSS", "localStorage"],
      kind: "rock-paper-scissors",
    },
    {
      id: "quintet",
      title: "QUINTET",
      description:
        "My friends website. An interactive 3D front-end site made with plain HTML, CSS and JavaScript.",
      tech: ["HTML", "CSS", "JavaScript"],
      kind: "iframe",
      liveUrl: "https://renzmaxs.github.io/quintet/",
      // EDIT ME if needed: I guessed the repository name from the live link above.
      // If your repository has a different name, change "quintet" in the next two lines.
      codeUrl: "https://github.com/renzmaxs/quintet",
      githubRepo: "quintet",
    },
  ],

  // ---------------------------------------------------------------------------
  // CERTIFICATES (the Certificates number on the About Me card is counted from this list)
  // The PDF file is in the public folder: public/certificate.pdf
  // ---------------------------------------------------------------------------
  certificates: [
    {
      id: "ai-fluency",
      title: "AI Fluency: Framework & Foundations",
      issuer: "Anthropic",
      awardedTo: "Rensford Dave Macas",
      file: "certificate.pdf",
    },
  ],

  // ---------------------------------------------------------------------------
  // HOBBIES. Each hobby is one file/folder card with its own photos.
  // The pictures below are placeholders.
  // EDIT ME: put your photos in public/images/landscape/ or public/images/gym/, then for each photo
  // change src (for example "images/landscape/lake.jpg"), alt (what the picture shows) and caption.
  // To add a photo, copy one { ... }, line and paste it. To remove a photo, delete its lines.
  // ---------------------------------------------------------------------------
  hobbies: [
    {
      id: "landscape-photography",
      title: "Landscape Photography",
      description: "Pictures of places and nature that I took myself.",
      photos: [
        {
          src: "images/landscape/Flowers.jpg",
          alt: "Placeholder for a landscape photo",
          caption: "Flowers blooming in a field during springtime.",
        },
        {
          src: "images/landscape/little-things.jpg",
          alt: "Placeholder for a landscape photo",
          caption: "Ants crawling on a leaf",
        },
        {
          src: "images/landscape/Blooms.jpg",
          alt: "Placeholder for a landscape photo",
          caption: "A single flower blooming by itself.",
        },
      ],
    },
    {
      id: "gym-workout",
      title: "Gym Workout",
      description: "Pictures of me posing after training.",
      photos: [
        {
          src: "images/gym/pose-1.jpg",
          alt: "Placeholder for a gym posing photo",
          caption: "posing in the gym",
        },
        {
          src: "images/gym/pose-2.jpg",
          alt: "Placeholder for a gym posing photo",
          caption: "posing with the bois in the gym",
        },
        {
          src: "images/gym/pose-3.jpg",
          alt: "Placeholder for a gym posing photo",
          caption: "posing with the bois in the gym pt.2",
        },
      ],
    },
  ],

  // ---------------------------------------------------------------------------
  // CONTACT
  // EDIT ME: replace the two placeholders below with your real phone number and address.
  // The Call, Copy and Maps buttons are built from these two lines.
  // ---------------------------------------------------------------------------
  contact: {
    // EDIT ME: for example "+00 000 000 0000"
    phone: "+63 985 030 5421",
    // EDIT ME: for example "Street, City, Country"
    address: "Brgy. Doña Consuelo, Ozamiz City, Philippines",
    // The Socials slot is empty on purpose. To add one, remove the // in front of the example
    // line and change it.
    socials: [
      { label: "GitHub", url: "https://github.com/renzmaxs" },
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/rensford-dave-macas-184439455",
      },
      { label: "Facebook", url: "https://www.facebook.com/renz.maxs" },
    ],
  },

  // ---------------------------------------------------------------------------
  // MUSIC
  // mode "file"    = plays your own MP3 from the public folder (default)
  // mode "youtube" = plays a hidden YouTube video: paste its link in youtubeUrl
  // EDIT ME: put your MP3 at public/audio/fall-from-the-sky-slowed-reverb.mp3
  // ---------------------------------------------------------------------------
  music: {
    mode: "file",
    title: "Fall from the sky (slowed, reverb)",
    filePath: "audio/fall-from-the-sky-slowed-reverb.mp3",
    youtubeUrl: "",
    defaultVolume: 0.5, // from 0 (silent) to 1 (full)
  },
};

// These numbers are COUNTED from the lists above. Never type them by hand.
// ".length" means "how many items are in this list".
export const stats = {
  projects: content.projects.length,
  skills: content.skills.length,
  certificates: content.certificates.length,
};
