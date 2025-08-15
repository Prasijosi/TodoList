(() => {
  const $ = id => document.getElementById(id);
  const LS = 'todo_v2_colorful';
  let tasks = JSON.parse(localStorage.getItem(LS) || '[]');

  const persist = () => localStorage.setItem(LS, JSON.stringify(tasks));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

  const render = (q='') => {
    const f = q.trim().toLowerCase();
    const visible = tasks.filter(t => t.text.toLowerCase().includes(f));
    $('list').innerHTML = visible.map(t => `
      <div class="task" data-id="${t.id}" role="listitem">
        <input class="chk" type="checkbox" ${t.done ? 'checked':''} aria-label="toggle">
        <div>
          <div class="text ${t.done? 'completed':''}" tabindex="0" data-id="${t.id}">${esc(t.text)}</div>
          <div class="meta">${new Date(t.at).toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
        </div>
        <div class="actions">
          <button class="small edit" data-action="edit">Edit</button>
          <button class="small del" data-action="del">Delete</button>
        </div>
      </div>
    `).join('');
    $('empty').hidden = tasks.length !== 0;
    updateCounts(); persist();
  };

  const updateCounts = () => $('counts').textContent = `${tasks.length} task${tasks.length!==1?'s':''} — ${tasks.filter(t=>t.done).length} done`;
  const add = text => { const s=text.trim(); if(!s) return; tasks.unshift({ id:uid(), text:s, done:false, at:Date.now()}); $('taskInput').value=''; render($('searchInput').value); };
  const toggle = id => { const t=tasks.find(x=>x.id===id); if(t) t.done=!t.done; render($('searchInput').value); };
  const remove = id => { tasks = tasks.filter(x=>x.id!==id); render($('searchInput').value); };
  const edit = (id,newText) => { const t=tasks.find(x=>x.id===id); if(!t) return; const s=newText.trim(); if(!s) remove(id); else { t.text=s; render($('searchInput').value); } };

  $('addForm').addEventListener('submit', e => { e.preventDefault(); add($('taskInput').value); });
  $('searchInput').addEventListener('input', e => render(e.target.value));
  $('clearCompleted').addEventListener('click', ()=>{ tasks = tasks.filter(t=>!t.done); render($('searchInput').value); });
  $('clearAll').addEventListener('click', ()=>{ if(confirm('Remove ALL tasks?')){ tasks=[]; render(''); }});

  $('list').addEventListener('click', e => {
    const row = e.target.closest('.task'); if(!row) return; const id=row.dataset.id;
    if (e.target.classList.contains('chk')) { toggle(id); return; }
    const action = e.target.dataset.action;
    if (action === 'del') remove(id);
    if (action === 'edit') startEdit(row,id);
  });

  $('list').addEventListener('dblclick', e => {
    const txt = e.target.closest('.text'); if(!txt) return;
    startEdit(txt.closest('.task'), txt.dataset.id);
  });

  function startEdit(row,id){
    const textEl = row.querySelector('.text'); const orig = textEl.textContent;
    const input = document.createElement('input'); input.value = orig; input.style.width = '100%';
    row.querySelector('div').replaceChild(input, textEl); input.focus(); input.setSelectionRange(input.value.length, input.value.length);
    const finish = save => save ? edit(id,input.value) : render($('searchInput').value);
    input.addEventListener('keydown', ev => { if(ev.key==='Enter') finish(true); if(ev.key==='Escape') finish(false); });
    input.addEventListener('blur', ()=> finish(true), { once:true });
  }

  if(!tasks.length){
    tasks = [
      { id:uid(), text:'Buy coffee', done:false, at:Date.now()-3600000 },
      { id:uid(), text:'Finish mini project', done:false, at:Date.now()-1800000 }
    ];
  }
  render();
  window.TODO = { get:()=>tasks, render, add };
})(); 