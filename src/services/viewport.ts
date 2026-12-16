// Android WebAPK/browser viewport: measure the available screen at normal zoom.
 // Do not override intentional pinch zoom or OS accessibility text sizing.
export function installViewport(){
  const root=document.documentElement
  let frame=0
  function measure(){
    frame=0
    const visual=window.visualViewport
    if(visual&&Math.abs(visual.scale-1)>.015)return
    const width=Math.floor(Math.min(root.clientWidth||innerWidth,innerWidth,visual?.width||innerWidth))
    const height=Math.floor(Math.min(innerHeight,visual?.height||innerHeight))
    if(width>0)root.style.setProperty('--app-viewport-width',width+'px')
    if(height>0)root.style.setProperty('--app-viewport-height',height+'px')
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
  measure()
  window.addEventListener('resize',schedule,{passive:true})
  window.addEventListener('orientationchange',schedule,{passive:true})
  window.addEventListener('pageshow',schedule,{passive:true})
  window.visualViewport?.addEventListener('resize',schedule,{passive:true})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()})
}
export function viewportReport(){
  const vv=window.visualViewport
  const metrics=(selector:string)=>{
    const el=document.querySelector<HTMLElement>(selector)
    if(!el)return null
    const r=el.getBoundingClientRect(),s=getComputedStyle(el)
    return {left:+r.left.toFixed(1),right:+r.right.toFixed(1),top:+r.top.toFixed(1),bottom:+r.bottom.toFixed(1),width:+r.width.toFixed(1),height:+r.height.toFixed(1),paddingLeft:s.paddingLeft,paddingRight:s.paddingRight,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}
  }
  return {platform:document.documentElement.dataset.platform,controlHeight:getComputedStyle(document.documentElement).getPropertyValue('--control-height').trim(),typography:['title','heading','body','compact','small'].map(role=>({role,size:getComputedStyle(document.documentElement).getPropertyValue('--type-'+role).trim()})),viewport:{innerWidth,innerHeight,visualWidth:vv?.width,visualHeight:vv?.height,scale:vv?.scale,offsetLeft:vv?.offsetLeft,offsetTop:vv?.offsetTop,dpr:devicePixelRatio,documentWidth:document.documentElement.clientWidth},root:metrics('#root'),shell:metrics('.app-shell'),menu:metrics('#home-push-menu .home-push-links'),firstMenuRow:metrics('#home-push-menu .home-push-links-main button'),footer:metrics('.home-footer'),navLabel:metrics('.home-nav-label'),dev:metrics('.dev-sheet')}
}
