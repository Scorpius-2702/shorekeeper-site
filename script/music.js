const musicToggle = document.querySelector('.music-toggle');
const music = document.querySelector('.music');
const musicBox = document.querySelector('.music-box');
const musicLabel = document.querySelector('.music-label');
const musicList = document.querySelector('.music-list');
const musicPlay = document.querySelector('.music-play');
const musicNow = document.querySelector('.music-now');
const canHover = window.matchMedia('(hover: hover)').matches;
let musicTracks = [];
let currentTrack = -1;
const musicVol = document.querySelector('.music-vol');
const musicVolValue = document.querySelector('.music-vol-value');
let musicLevel = 0.5;
const ear = { room: null, node: null, bins: null };

function openEar() {
  if (ear.room === null) {
    if (canHover === false || location.protocol.startsWith('http') === false) {
      return;
    }
    ear.room = new AudioContext({ latencyHint: 'playback' });
  }
  ear.room
    .resume()
    .then(() => {
      if (ear.node === null && ear.room.state === 'running') {
        ear.node = ear.room.createAnalyser();
        ear.node.fftSize = 1024;
        ear.node.smoothingTimeConstant = 0.55;
        ear.bins = new Uint8Array(ear.node.frequencyBinCount);
        ear.room.createMediaElementSource(music).connect(ear.node).connect(ear.room.destination);
      }
      music.dispatchEvent(new Event('hear'));
    })
    .catch((error) => {
      console.warn('The site cannot hear the music', error);
    });
}

function listening() {
  return ear.node !== null && music.paused === false;
}

music.addEventListener('play', openEar);

music.addEventListener('pause', () => {
  ear.room?.suspend();
});

function setLevel(percent) {
  musicLevel = percent / 100;
  musicVol.style.setProperty('--vol', `${percent}%`);
  musicVolValue.textContent = percent;
  if (musicToggle.getAttribute('aria-pressed') === 'true') {
    gsap.killTweensOf(music);
    music.volume = musicLevel;
  }
}

musicVol.addEventListener('input', () => {
  setLevel(Number(musicVol.value));
});

setLevel(Number(musicVol.value));

function markMusic(on) {
  musicToggle.setAttribute('aria-pressed', on);
  musicPlay.querySelector('span').textContent = on ? 'Pause' : 'Play';
  musicPlay.querySelector('path').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M5 3v18l15-9z');
  music.dispatchEvent(new Event('statechange'));
}

function setMusic(on) {
  if (on && currentTrack === -1 && musicTracks.length > 0) {
    pickTrack(0);
    return;
  }
  markMusic(on);
  if (on) {
    music.volume = 0;
    music.play().catch((error) => {
      if (error.name !== 'AbortError') {
        markMusic(false);
      }
    });
    gsap.to(music, { volume: musicLevel, duration: 0.8, overwrite: 'auto' });
  } else {
    gsap.to(music, {
      volume: 0,
      duration: 0.4,
      overwrite: 'auto',
      onComplete: () => {
        music.pause();
      }
    });
  }
}

musicToggle.addEventListener('click', () => {
  if (canHover === false) {
    setPanel(musicBox.classList.contains('is-open') === false);
    return;
  }
  setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
});

musicPlay.addEventListener('click', () => {
  setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
});

function setPanel(open) {
  musicBox.classList.toggle('is-open', open);
  musicToggle.setAttribute('aria-expanded', open);
}

function clockTime(seconds) {
  return `${Math.floor(seconds / 60)}:${twoDigits(Math.floor(seconds) % 60)}`;
}

function trackNames(track) {
  return track.title.split(' / ');
}

function nameMusic() {
  if (currentTrack !== -1) {
    musicLabel.textContent = phoneScreen.matches ? 'Music' : trackNames(musicTracks[currentTrack])[0];
  }
}

function pickTrack(index) {
  if (index === currentTrack && musicToggle.getAttribute('aria-pressed') === 'true') {
    return;
  }
  if (index !== currentTrack) {
    const buttons = musicList.querySelectorAll('.music-track');
    if (currentTrack !== -1) {
      buttons[currentTrack].removeAttribute('aria-current');
      showSeconds(currentTrack, -1);
    }
    buttons[index].setAttribute('aria-current', 'true');
    currentTrack = index;
    music.src = musicTracks[index].file;
    nameMusic();
    musicToggle.title = musicTracks[index].title;
    musicToggle.classList.add('has-track');
    musicNow.textContent = `Now ${twoDigits(index + 1)} / ${twoDigits(musicTracks.length)}`;
  }
  setMusic(true);
}

function buildTrack(track, index) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music-track';
  button.setAttribute('aria-label', track.title);
  const [latin, english] = trackNames(track);
  const title = document.createElement('span');
  title.className = 'music-title';
  title.append(latin);
  if (english !== undefined) {
    const line = document.createElement('i');
    line.textContent = english;
    title.append(line);
  }
  const time = document.createElement('span');
  time.className = 'music-time';
  time.textContent = '-:--';
  button.append(title, time);
  button.addEventListener('click', () => {
    pickTrack(index);
  });
  item.append(button);

  const probe = new Audio();
  probe.preload = 'metadata';
  probe.addEventListener('loadedmetadata', () => {
    const seconds = Math.round(probe.duration);
    item.seconds = probe.duration;
    time.textContent = clockTime(seconds);
  });
  probe.src = track.file;
  return item;
}

async function loadMusic() {
  const panel = document.querySelector('.music-panel');
  musicTracks = await readData('data/music.json', panel, 'The songs did not load.', loadMusic);
  musicBox.style.setProperty('--songs', Math.max(4, musicTracks.length));
  for (let i = 0; i < musicTracks.length; i++) {
    musicList.append(buildTrack(musicTracks[i], i));
  }
}

function showSeconds(index, now) {
  const item = musicList.children[index];
  if (item?.seconds > 0) {
    const whole = clockTime(Math.round(item.seconds));
    item.querySelector('.music-time').textContent = now < 0 ? whole : `${clockTime(now)} / ${whole}`;
  }
}

music.addEventListener('timeupdate', () => {
  showSeconds(currentTrack, music.currentTime);
});

musicBox.addEventListener('focusin', (event) => {
  if (musicBox.contains(event.relatedTarget) === false && event.target.matches(':focus-visible')) {
    setPanel(true);
  }
});

musicBox.addEventListener('focusout', (event) => {
  if (musicBox.contains(event.relatedTarget) === false) {
    setPanel(false);
  }
});

musicBox.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && musicBox.classList.contains('is-open')) {
    event.stopPropagation();
    setPanel(false);
    musicToggle.focus();
  }
});

document.addEventListener('pointerdown', (event) => {
  if (musicBox.contains(event.target) === false) {
    setPanel(false);
  }
});
