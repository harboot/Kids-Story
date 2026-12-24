import { t } from './i18n.js';

// Optional multipage descriptions. Regular stories still use the single text
// paragraph and never display the pagination controls.
export function createStoryDescription({text,controls,previous,next,counter}) {
  let pages=[],index=0;
  function render(){
    const page=pages[index];
    if(!page)return;
    text.textContent=page.text;
    if(controls)controls.hidden=pages.length<2;
    if(counter)counter.textContent=pages.length>1?`${page.title} · ${index+1}/${pages.length}`:'';
  }
  function move(step){
    if(pages.length<2)return;
    index=(index+step+pages.length)%pages.length;
    render();
  }
  previous?.addEventListener('click',()=>move(-1));
  next?.addEventListener('click',()=>move(1));
  return {
    setScene(intro,extra=[]){
      const valid=Array.isArray(extra)?extra.filter(p=>typeof p?.title==='string'&&p.title.trim()&&typeof p?.text==='string'&&p.text.trim()):[];
      pages=[{title:t('story.explore'),text:intro},...valid];
      index=0;render();
    }
  };
}
