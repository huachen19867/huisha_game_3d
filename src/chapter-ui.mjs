const copyText=window.HuishaCopy;
export const equipment = {
    wellScrap: [copyText('well.scrap.name'),copyText('well.scrap.held')],
    envelope: [copyText('housemap.car_envelope.title'),copyText('chapter-ui.equipment.envelope')],
    lunchbox: [copyText('chapter-ui.equipment.lunchbox'),copyText('chapter-ui.equipment.lunchbox.2')],
    key: [copyText('chapter-ui.equipment.key'),copyText('chapter-ui.equipment.key.2')],
    heightStrip: [copyText('housemap.height_stitch.location'),copyText('chapter-ui.equipment.heightstrip')],
    lamp: [copyText('housemap.altar.title'),copyText('chapter-ui.equipment.lamp')],
    weight: [copyText('chapter-ui.equipment.weight'),copyText('chapter-ui.equipment.weight.2')],
    matches: [copyText('chapter-ui.equipment.matches'),copyText('chapter-ui.equipment.matches.2')],
    rice: [copyText('chapter-ui.equipment.rice'),copyText('chapter-ui.equipment.rice.2')],
    paper: [copyText('chapter-ui.equipment.paper'),copyText('chapter-ui.equipment.paper.2')],
    cardigan:[copyText('cardigan.name'),copyText('cardigan.bag')],
    cellarKey:[copyText('chapter-ui.equipment.cellarkey'),copyText('chapter-ui.equipment.cellarkey.2')],
    coffinKey:[copyText('chapter-ui.equipment.coffinkey'),copyText('chapter-ui.equipment.coffinkey.2')],
    familyLetter: [copyText('chapter-ui.equipment.familyletter'),copyText('chapter-ui.equipment.familyletter.2')],
    roadPhoto:[copyText('chapter-ui.equipment.roadphoto'),copyText('chapter-ui.equipment.roadphoto.2')],
    uniform: [copyText('housemap.uniform_cuff.location'),copyText('chapter-ui.equipment.uniform')]
};

export function household(context,item) {
    const {story,scene,open,close,audio,inspectUniform,readRecord}=context;
    const s=story.state, back=[copyText('chapter-ui.household'),close];
    const redraw=()=>{story.save();scene.syncState(true);};
    function obtain(id) {
        if(story.takeGear(id)) audio.paper();
        scene.syncState();close();
    }
    if(item.id==='wardrobe') {
        if(s.wardrobeOpen) open(copyText('chapter-ui.household.2'),copyText('chapter-ui.household.3'),[back]);
        else open(item.title,item.text,[[copyText('chapter-ui.household.4'),()=>open(copyText('chapter-ui.household.5'),copyText('chapter-ui.household.6'),[[copyText('chapter-ui.household.7'),()=>household(context,item)],back])],
            [copyText('chapter-ui.household.8'),()=>{s.wardrobeOpen=true;
                const pose=scene.controls.snapshot();
                if(!scene.controls.canOccupy(pose.x,pose.z)) scene.controls.teleport({...pose,x:-11.27});
                story.save();scene.syncState();audio.latch();close();}],back]);
    } else if(['wedding_chest','cardigan_bed','wedding_photo'].includes(item.id)) {
        const find=id=>scene.map.interactables.find(entry=>entry.id===id);
        const move=place=>{s.cardiganPlace=place;redraw();audio.paper();};
        const carry=()=>{move('carried');close();};
        function compare(){
            story.record('wedding_sitting');
            readRecord(find('wedding_sitting'),[back]);
        }
        function bed(){
            if(s.cardiganPlace==='carried'){
                open(item.title,item.text,[[copyText('cardigan.spread'),()=>{move('bed');bed();}],back]);
                return;
            }
            if(s.cardiganPlace!=='bed'){close();return;}
            story.record('cardigan_detail');
            const actions=[[copyText('cardigan.fold'),carry],back];
            if(s.records.includes('wedding_photo'))actions.unshift([copyText('cardigan.compare'),compare]);
            readRecord(find('cardigan_detail'),actions);
        }
        function lock(guess=''){
            function unlock(){
                if(input.value!=='1986'){feedback.textContent=copyText('chapter-ui.unlock');input.select();return;}
                s.chestOpen=true;redraw();audio.latch();household(context,item);
            }
            const actions=[[copyText('chapter-ui.household.13'),unlock]];
            if(s.records.includes('wedding_photo'))actions.push([copyText('cardigan.reviewPhoto'),()=>{
                const previous=input.value;
                readRecord(find('wedding_photo'),[[copyText('cardigan.backToLock'),()=>lock(previous)],back]);
            }]);
            open(item.title,item.text,[...actions,back]);
            const input=document.createElement('input'),feedback=document.createElement('p');
            input.type='text';input.inputMode='numeric';input.maxLength=4;input.value=guess;
            input.placeholder=copyText('chapter-ui.household.14');input.setAttribute('aria-label',copyText('chapter-ui.household.15'));
            feedback.setAttribute('role','status');document.getElementById('reader-body').append(input,feedback);
            input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();unlock();}};input.focus();
        }
        if(item.id==='wedding_photo'){
            const actions=[back];
            if(s.cardiganPlace==='bed')actions.unshift([copyText('cardigan.compare'),compare]);
            readRecord(item,actions);
        }else if(item.id==='cardigan_bed')bed();
        else if(!s.chestOpen)lock();
        else{
            const hasKey=s.gear.includes('cellarKey'),actions=[];
            let text=copyText(hasKey?'chapter-ui.household.10':'chapter-ui.household.11');
            if(!hasKey)actions.push([copyText('chapter-ui.household.12'),()=>obtain('cellarKey')]);
            if(s.cardiganPlace==='chest'){
                text+='\n\n'+copyText('cardigan.folded');
                actions.push([copyText('cardigan.take'),carry]);
            }else if(s.cardiganPlace==='carried'){
                actions.push([copyText('cardigan.replace'),()=>{move('chest');household(context,item); }]);
            }
            open(copyText('chapter-ui.household.9'),text,[...actions,back]);
        }
    } else if(item.id==='attic_winch'){
        if(!s.basketDown) open(item.title,item.text,[[copyText('chapter-ui.household.16'),()=>{
            s.basketDown=true;redraw();audio.latch();household(context,item);
        }],back]);
        else open(copyText('chapter-ui.household.17'),s.gear.includes('paper')?copyText('chapter-ui.household.18'):copyText('chapter-ui.household.19'),s.gear.includes('paper')?[back]:[[copyText('chapter-ui.household.20'),()=>obtain('paper')],back]);
    } else if(item.id==='cellar_door'){
        const key=s.gear.includes('cellarKey');
        open(item.title,s.cellarOpen?copyText('chapter-ui.household.21'):key?copyText('chapter-ui.household.22'):copyText('chapter-ui.household.23'),
            key&&!s.cellarOpen?[[copyText('chapter-ui.household.24'),()=>{s.cellarOpen=true;redraw();audio.latch();close();}],back]:[back]);
    } else if(item.id==='sump_grate'){
        open(item.title,s.filterClear?copyText('chapter-ui.household.25'):item.text,s.filterClear?[back]:[[copyText('chapter-ui.household.26'),()=>{
            s.filterClear=true;redraw();audio.paper();close();
        }],back]);
    } else if(item.id==='sump_pump'){
        open(item.title,s.sumpDrained?copyText('chapter-ui.household.27'):item.text,s.sumpDrained?[back]:[[copyText('chapter-ui.household.28'),()=>{
            if(!s.filterClear){audio.knock();open(copyText('chapter-ui.household.29'),copyText('chapter-ui.household.30'),[back]);return;}
            s.sumpDrained=true;redraw();audio.water('empty');open(copyText('chapter-ui.household.31'),copyText('chapter-ui.household.32'),[back]);
        }],back]);
    } else if(item.id==='cellar_keyring'){
        open(item.title,s.gear.includes('coffinKey')?copyText('chapter-ui.household.33'):item.text,s.gear.includes('coffinKey')?[back]:[[copyText('chapter-ui.household.34'),()=>obtain('coffinKey')],back]);
    } else if(item.id==='leak_basin') {
        const description=s.leakMuffled?copyText('chapter-ui.household.35'):item.text;
        const canCompare=s.records.includes('corridor_drip') && !s.records.includes('basin_quiet');
        const actions=[[copyText(s.leakMuffled?'chapter-ui.household.36':'chapter-ui.household.37'),()=>{
            s.leakMuffled=!s.leakMuffled; redraw(); close();
            if(s.leakMuffled && canCompare)context.startListening(item,1);
        }]];
        if(s.leakMuffled && canCompare)actions.unshift([copyText('hall.watchDrop'),()=>{
            close();context.startListening(item,1);
        }]);
        open(item.title,description,[...actions,back]);
    } else if(item.id==='rice_bowl') {
        const supper=context.supperChoices();
        if (s.riceStage==='covered') {
            s.riceStage='empty'; story.save(); scene.syncState(); audio.latch();
        } else if (s.gear.includes('rice') || s.offerings.includes('rice')) {
            open(copyText('interaction.showprompt.4'),s.offerings.includes('rice')?copyText('chapter-ui.household.38'):copyText('chapter-ui.household.39'),[...supper,back]);
        } else if (s.riceStage==='empty') {
            story.record(item.id);
            const serve = withPork => {
                s.riceStage='served';s.porkOnRice=withPork;
                story.save();scene.syncState();audio.knock();close();
            };
            open(copyText('chapter-ui.household.40'),item.text+copyText('chapter-ui.household.41'),
                [[copyText('chapter-ui.household.42'),()=>serve(false)],[copyText('chapter-ui.household.43'),()=>serve(true)],...supper,[copyText('chapter-ui.household.44'),close]]);
        } else {
            story.record(item.id);
            open(copyText('chapter-ui.household.45'),(s.porkOnRice?copyText('chapter-ui.household.46'):copyText('chapter-ui.household.47'))+copyText('chapter-ui.household.48'),[[copyText('chapter-ui.household.49'),()=>obtain('rice')],...supper,[copyText('chapter-ui.household.50'),close]]);
        }
    } else if(['brass_weight','matchbox'].includes(item.id)) {
        const id={brass_weight:'weight',matchbox:'matches'}[item.id];
        open(item.title,s.gear.includes(id)?copyText('chapter-ui.household.51'):item.text,
            s.gear.includes(id)?[back]:[[copyText('chapter-ui.household.52', equipment[id][0]),()=>obtain(id)],back]);
    } else if(item.id==='altar' && s.opened) {
        const offered = id => s.offerings.includes(id);
        const lines = [];
        if (!s.offerings.length) lines.push(copyText('chapter-ui.household.56'));
        if (offered('rice')) lines.push(copyText(s.porkOnRice ? 'chapter-ui.household.57' : 'chapter-ui.household.58'));
        if (offered('incense')) lines.push(copyText('chapter-ui.household.60'));
        if (offered('paper')) lines.push(copyText('chapter-ui.household.61'));
        const actions = [];
        const offer = (id, label, missing) => actions.push([label, () => {
            if (!story.offer(id)) {
                open(copyText('chapter-ui.household.66'), missing, [back]);
                return;
            }
            if (id === 'rice') audio.knock();
            else audio.paper();
            scene.syncState();
            if (s.offerings.length === 3) open(copyText('chapter-ui.household.67'),copyText('vigil.supper'),[back]);
            else household(context,item);
        }]);
        if (!offered('rice')) offer('rice',copyText('chapter-ui.household.53'),copyText('chapter-ui.household.rice'));
        if (!offered('incense')) {
            offer('candle',copyText('vigil.candle'));
            if (s.gear.includes('matches')) offer('matches',copyText('vigil.matches'));
        }
        if (!offered('paper')) offer('paper',copyText('chapter-ui.household.55'),copyText('chapter-ui.household.paper'));
        open(copyText('chapter-ui.household.67'), lines.join('\n\n'), [...actions,back]);
    } else if(item.id==='coffin' && s.opened) {
        const lookInside=()=>open(copyText('chapter-ui.household.68'),copyText(s.uniformTaken?'chapter-ui.household.69':'chapter-ui.household.70'),
            s.uniformTaken?[back]:[[copyText('chapter-ui.household.72'),()=>{
                s.uniformTaken=true;story.save();scene.syncState();audio.paper();inspectUniform();
            }],back]);
        if (s.coffinOpen) { lookInside(); return true; }
        story.record(item.id);
        const checkSeam = [copyText('coffin.touch'), () => {
            audio.paper();
            open(copyText('coffin.seamTitle'),copyText('coffin.caught'),[[copyText('coffin.lookAgain'),()=>household(context,item)],back]);
        }];
        if (!s.coffinCordsAside) {
            open(item.title,copyText('chapter-ui.household.79'),[checkSeam,[copyText('coffin.moveCords'),()=>{
                s.coffinCordsAside = true;
                redraw(); audio.paper(); household(context,item);
            }],back]);
        } else if (!s.oldCoffinLatch && !s.gear.includes('coffinKey')) {
            open(copyText('chapter-ui.household.73'),copyText('chapter-ui.household.74'),[checkSeam,back]);
        } else {
            open(copyText('chapter-ui.household.75'),copyText(s.oldCoffinLatch ? 'chapter-ui.household.77' : 'chapter-ui.household.76'),[
                [copyText('chapter-ui.household.78'),()=>{
                    s.coffinOpen=true;story.save();scene.syncState();audio.knock();close();
                }],checkSeam,back]);
        }
    } else return false;
    return true;
}
