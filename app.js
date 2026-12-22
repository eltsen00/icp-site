(() => {
  'use strict';

  const NOTES = [
    {
      id: 'morning-walk',
      category: '步履',
      date: '2026-12-12',
      readTime: '2 分钟',
      title: '晨间步行的三十分钟',
      excerpt: '早出门半小时，绕着街角公园慢慢走一圈，很多原本紧绷的念头会在脚步里自然松开。',
      body: [
        '这段时间养成了一个很简单的习惯：在开始一天的工作之前，先换好鞋下楼走三十分钟。不追求配速，也不刻意看步数，只是沿着熟悉的林荫道绕两圈，顺便看看季节给树叶留下的变化。',
        '最初以为早起出门会让人更困，后来发现正好相反。早晨的空气清爽，街道上没有午后的喧嚣，听着鞋底轻踏路面的声音，前一天遗留的杂念慢慢就有了顺序。',
        '回到书桌前泡一杯温水，把当天最要紧的两三件事写在纸上，整个上午都会踏实很多。所谓“行履”，大概就是这样在日常里留出一段不被打扰的节奏。'
      ]
    },
    {
      id: 'slow-reading',
      category: '阅读',
      date: '2026-11-28',
      readTime: '3 分钟',
      title: '重读旧书的慢速度',
      excerpt: '相比每年追赶新的书单，偶尔抽出一本几年前翻过的旧书重新细读，往往能看见不一样的层次。',
      body: [
        '以前总想在年底统计自己读完了多少本书，翻页很快，合上书却常记不清作者真正想表达什么。今年开始刻意放慢速度，把一部分阅读时间留给书架上的旧书。',
        '同一段文字，在两三年前读来或许只是普通的叙述，如今结合自己的经历再看，反而多了一层安静的共鸣。偶尔翻到当年铅笔划下的横线，还会想起当时的心境。',
        '现在读书习惯夹一张折叠好的空白卡片，遇到值得回味的句子，就用自己的话记下一两行感想。书读得慢一些没关系，留得下来的才是真正读进去了。'
      ]
    },
    {
      id: 'desk-reset',
      category: '日常',
      date: '2026-11-15',
      readTime: '2 分钟',
      title: '给书桌做一次减法',
      excerpt: '桌面堆放的东西越多，注意力越容易被分散。每周花十分钟复原，能让专注来得更轻松。',
      body: [
        '前阵子整理书桌，把抽屉和桌面上的零碎物品全部搬开，才发现真正每天会用到的其实不过几样：笔记本、一只水杯、一支好写的笔和一盏台灯。',
        '把备用线材、很少翻开的说明书和多余的便利贴收进统一的收纳盒后，桌面空出了大半。视觉上安静下来，坐下看书或写记录时，明显更少去东摸西看。',
        '现在每周五晚上都会花五到十分钟把桌面擦拭一遍，归位物品。习惯虽小，却能让周一的清晨有个清爽的开始。'
      ]
    },
    {
      id: 'season-care',
      category: '日常',
      date: '2026-10-29',
      readTime: '2 分钟',
      title: '换季整理的几点心得',
      excerpt: '每次换季并不需要大动干戈，只需把常穿的留在顺手处，把收起来的认真清洁与通风。',
      body: [
        '入冬前把鞋柜和衣柜重新整理了一遍。与其一口气买齐新物件，不如先看看手头现有的东西哪些还能继续陪自己走过下一个季节。',
        '平时常穿的几双鞋，提前用软刷清理灰尘、擦净鞋边，塞上干净纸团放在阳台通风处晾半天再收进盒里。皮革材质薄涂一层保养油，来年取出时依然柔软服帖。',
        '整理的过程也是盘点需求的过程。知道自己拥有什么，就不会轻易被眼花缭乱的信息牵着走。'
      ]
    },
    {
      id: 'plain-notes',
      category: '阅读',
      date: '2026-10-08',
      readTime: '2 分钟',
      title: '关于记录习惯的小结',
      excerpt: '越简单的记录工具越容易坚持。纯粹的文字和清晰的目录，过了很久依然好找好读。',
      body: [
        '这些年尝试过不少排版复杂的记录方式，起初总是兴致勃勃地搭框架、选模板，但往往坚持不了几周就嫌维护太繁琐。',
        '后来慢慢回到最朴素的做法：按日期写下简短的文字，偶尔配上自己常用的一两个小换算。没有繁复的装饰，也不依赖复杂的系统，打开就能读，随时也能改。',
        '这个叫“行履清记”的小页面也是照着这个思路做的。内容不多，结构简单，希望它能像一本干净的便携笔记本一样长久留存。'
      ]
    }
  ];

  // Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Notes rendering & filter
  const notesGrid = document.getElementById('notes-grid');
  const noteCountLabel = document.getElementById('note-count-label');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const dialog = document.getElementById('note-dialog');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogCategory = document.getElementById('dialog-category');
  const dialogMeta = document.getElementById('dialog-meta');
  const dialogContent = document.getElementById('dialog-content');
  const dialogClose = document.getElementById('dialog-close');
  const dialogCloseBottom = document.getElementById('dialog-close-bottom');

  if (noteCountLabel) {
    noteCountLabel.textContent = `随笔 ${NOTES.length} 篇 · 本地工具 4 项`;
  }

  function openNote(note) {
    if (!dialog) return;
    dialogCategory.textContent = note.category;
    dialogTitle.textContent = note.title;
    dialogMeta.textContent = `${note.date} · 阅读约 ${note.readTime}`;
    dialogContent.innerHTML = '';
    note.body.forEach((paragraph) => {
      const p = document.createElement('p');
      p.textContent = paragraph;
      dialogContent.appendChild(p);
    });
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeNote() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  function renderNotes(category) {
    if (!notesGrid) return;
    notesGrid.innerHTML = '';
    const list = category === '全部' ? NOTES : NOTES.filter((n) => n.category === category);
    list.forEach((note) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'note-card';
      card.setAttribute('aria-label', `阅读：${note.title}`);

      const metaTop = document.createElement('div');
      metaTop.className = 'note-meta-top';

      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = note.category;

      const date = document.createElement('span');
      date.textContent = note.date;

      metaTop.appendChild(badge);
      metaTop.appendChild(date);

      const title = document.createElement('h3');
      title.textContent = note.title;

      const excerpt = document.createElement('p');
      excerpt.className = 'note-excerpt';
      excerpt.textContent = note.excerpt;

      const more = document.createElement('span');
      more.className = 'note-readmore';
      more.textContent = `展开全文（${note.readTime}） →`;

      card.appendChild(metaTop);
      card.appendChild(title);
      card.appendChild(excerpt);
      card.appendChild(more);

      card.addEventListener('click', () => openNote(note));
      notesGrid.appendChild(card);
    });
  }

  function selectFilter(btn, focusTab) {
    filterBtns.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('is-active', isSelected);
      b.setAttribute('aria-selected', String(isSelected));
      b.tabIndex = isSelected ? 0 : -1;
    });
    if (notesGrid && btn.id) notesGrid.setAttribute('aria-labelledby', btn.id);
    renderNotes(btn.dataset.category || '全部');
    if (focusTab) btn.focus();
  }

  filterBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => selectFilter(btn, false));
    btn.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (index + 1) % filterBtns.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (index - 1 + filterBtns.length) % filterBtns.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = filterBtns.length - 1;
      }
      if (nextIndex !== null) {
        event.preventDefault();
        selectFilter(filterBtns[nextIndex], true);
      }
    });
  });

  if (dialogClose) dialogClose.addEventListener('click', closeNote);
  if (dialogCloseBottom) dialogCloseBottom.addEventListener('click', closeNote);
  if (dialog) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeNote();
    });
  }

  renderNotes('全部');

  // Tool 1: Pace Calculator
  const paceKm = document.getElementById('pace-km');
  const paceMin = document.getElementById('pace-min');
  const paceSec = document.getElementById('pace-sec');
  const paceOutPace = document.getElementById('pace-out-pace');
  const paceOutSpeed = document.getElementById('pace-out-speed');
  const paceOutSteps = document.getElementById('pace-out-steps');

  function updatePace() {
    const km = parseFloat(paceKm.value);
    const min = parseFloat(paceMin.value) || 0;
    const sec = parseFloat(paceSec.value) || 0;
    const totalSec = Math.max(0, min * 60 + sec);

    if (!km || km <= 0 || totalSec <= 0) {
      paceOutPace.textContent = '--';
      paceOutSpeed.textContent = '--';
      paceOutSteps.textContent = '--';
      return;
    }

    const paceSecPerKm = totalSec / km;
    let pMin = Math.floor(paceSecPerKm / 60);
    let pSec = Math.round(paceSecPerKm % 60);
    if (pSec === 60) {
      pMin += 1;
      pSec = 0;
    }
    const speed = km / (totalSec / 3600);
    const steps = Math.round((km * 1000) / 0.7);

    paceOutPace.textContent = `${String(pMin).padStart(2, '0')}'${String(pSec).padStart(2, '0')}"/km`;
    paceOutSpeed.textContent = `${speed.toFixed(2)} km/h`;
    paceOutSteps.textContent = `约 ${steps.toLocaleString('zh-CN')} 步`;
  }

  [paceKm, paceMin, paceSec].forEach((el) => el && el.addEventListener('input', updatePace));
  updatePace();

  // Tool 2: Unit Converter
  const unitType = document.getElementById('unit-type');
  const unitInput = document.getElementById('unit-input');
  const unitLabelA = document.getElementById('unit-label-a');
  const unitLabelB = document.getElementById('unit-label-b');
  const unitOutA = document.getElementById('unit-out-a');
  const unitOutB = document.getElementById('unit-out-b');

  const UNIT_CONFIG = {
    'length-cm-in': {
      a: '厘米',
      b: '英寸',
      toB: (v) => v / 2.54,
      toA: (v) => v * 2.54
    },
    'dist-km-mi': {
      a: '公里',
      b: '英里',
      toB: (v) => v / 1.609344,
      toA: (v) => v * 1.609344
    },
    'length-m-ft': {
      a: '米',
      b: '英尺',
      toB: (v) => v * 3.28084,
      toA: (v) => v / 3.28084
    },
    'temp-c-f': {
      a: '℃',
      b: '℉',
      toB: (v) => (v * 9) / 5 + 32,
      toA: (v) => ((v - 32) * 5) / 9
    }
  };

  function updateUnit() {
    const cfg = UNIT_CONFIG[unitType.value] || UNIT_CONFIG['length-cm-in'];
    const raw = parseFloat(unitInput.value);
    if (Number.isNaN(raw)) {
      unitLabelA.textContent = `-- ${cfg.a} =`;
      unitLabelB.textContent = `-- ${cfg.b} =`;
      unitOutA.textContent = '--';
      unitOutB.textContent = '--';
      return;
    }
    unitLabelA.textContent = `${raw} ${cfg.a} =`;
    unitLabelB.textContent = `${raw} ${cfg.b} =`;
    unitOutA.textContent = `${cfg.toB(raw).toFixed(2)} ${cfg.b}`;
    unitOutB.textContent = `${cfg.toA(raw).toFixed(2)} ${cfg.a}`;
  }

  if (unitType) unitType.addEventListener('change', updateUnit);
  if (unitInput) unitInput.addEventListener('input', updateUnit);
  updateUnit();

  // Tool 3: Reading Progress
  const bookTotal = document.getElementById('book-total');
  const bookDone = document.getElementById('book-done');
  const bookDaily = document.getElementById('book-daily');
  const bookOutPct = document.getElementById('book-out-pct');
  const bookOutLeft = document.getElementById('book-out-left');
  const bookOutDays = document.getElementById('book-out-days');
  const bookBar = document.getElementById('book-progress-bar');

  function updateBook() {
    const total = Math.max(0, parseInt(bookTotal.value, 10) || 0);
    const done = Math.max(0, Math.min(total, parseInt(bookDone.value, 10) || 0));
    const daily = Math.max(1, parseInt(bookDaily.value, 10) || 1);

    if (total === 0) {
      bookOutPct.textContent = '--';
      bookOutLeft.textContent = '--';
      bookOutDays.textContent = '--';
      bookBar.style.width = '0%';
      return;
    }

    const left = Math.max(0, total - done);
    const pct = (done / total) * 100;
    const days = left === 0 ? 0 : Math.ceil(left / daily);

    bookOutPct.textContent = `${pct.toFixed(1)}%`;
    bookOutLeft.textContent = `${left} 页`;
    bookOutDays.textContent = days === 0 ? '已完成' : `${days} 天`;
    bookBar.style.width = `${pct.toFixed(1)}%`;
  }

  [bookTotal, bookDone, bookDaily].forEach((el) => el && el.addEventListener('input', updateBook));
  updateBook();

  // Tool 4: Focus Timer
  const timerDisplay = document.getElementById('timer-display');
  const timerToggle = document.getElementById('timer-toggle');
  const timerReset = document.getElementById('timer-reset');
  const timerStatus = document.getElementById('timer-status');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));

  let selectedSeconds = 25 * 60;
  let remainingSeconds = selectedSeconds;
  let timerId = null;
  let timerEndsAt = null;

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimer() {
    if (timerDisplay) timerDisplay.textContent = formatTime(remainingSeconds);
  }

  // Derive the remaining time from a target timestamp instead of counting
  // interval ticks: browsers throttle timers in background tabs, which
  // would otherwise make the countdown run slow.
  function syncRemainingSeconds() {
    if (timerEndsAt !== null) {
      remainingSeconds = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
    }
    return remainingSeconds;
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    timerEndsAt = null;
    if (timerToggle) timerToggle.textContent = '开始';
  }

  function tickTimer() {
    syncRemainingSeconds();
    renderTimer();
    if (remainingSeconds <= 0) {
      stopTimer();
      if (timerStatus) timerStatus.textContent = '本轮计时已结束，起身活动一下吧。';
    }
  }

  function resetTimer() {
    stopTimer();
    remainingSeconds = selectedSeconds;
    renderTimer();
    if (timerStatus) timerStatus.textContent = '就绪 · 切到后台也会按真实时间计时';
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const mins = parseInt(btn.dataset.minutes, 10) || 25;
      selectedSeconds = mins * 60;
      resetTimer();
    });
  });

  if (timerToggle) {
    timerToggle.addEventListener('click', () => {
      if (timerId !== null) {
        syncRemainingSeconds();
        stopTimer();
        renderTimer();
        if (timerStatus) timerStatus.textContent = '已暂停';
        return;
      }
      if (remainingSeconds <= 0) {
        remainingSeconds = selectedSeconds;
      }
      timerToggle.textContent = '暂停';
      if (timerStatus) timerStatus.textContent = '计时进行中…';
      timerEndsAt = Date.now() + remainingSeconds * 1000;
      timerId = window.setInterval(tickTimer, 250);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && timerId !== null) tickTimer();
  });

  if (timerReset) timerReset.addEventListener('click', resetTimer);
  renderTimer();
})();
