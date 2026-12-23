'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const bar = $('#bar'), dialog = $('#viewer'), movie = $('#movie');
  const nav = all('nav a'), sections = all('main section, #photoEssay');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const compact = matchMedia('(max-width:720px)');
  const frame = $('.fixedFrame'), track = $('#extension'), slider = $('#slider');
  const playback = $('#motionPlay'), full = $('#full');
  let large = $('#large');
  const fittings = [
    ['内层螺钉 × 2','Inner screws × 2','两枚内层螺钉分别嵌入 M8 膨胀螺钉，动画中最先旋出。','Each inner screw fits inside an M8 expansion screw. The two inner screws come out first.'],
    ['M8 膨胀螺钉 × 2','M8 expansion screws × 2','两枚膨胀螺钉分别与可延长截骨段上的两个侧孔配合。','The two expansion screws fit into the side holes of the extension sleeve.'],
    ['骑缝螺钉 × 1','Collar locking screw × 1','骑缝螺钉位于滚花调整垫的侧孔。它最后旋出，随后调整垫开始旋转。','The last screw to come out sits in the side of the knurled adjustment collar. The collar then begins to turn.']
  ];
  const shots = {front:['正视','Front'],back:['背视','Rear'],side:['侧视','Side'],iso:['等轴测','Isometric'],oblique:['斜向','Oblique'],joint:['股骨双髁','Femoral condyles'],insert:['聚乙烯衬垫','Tibial insert'],tray:['胫骨平台托','Tibial tray']};
  let en=false, view='iso', detail='joint', pin=0;
  const tr = (zh,english) => en ? english : zh;
  const label = (el,content) => el.setAttribute('aria-label',content);
  let theme=document.documentElement.dataset.theme;
  const photoDir=()=>theme+'/';
  // Each studio has its own rendered product and its own ground.
  const assetURL=name=>name+'?v=r6-31a31e3099';
  // Publication only. Keep at most five requests in flight. Reassemble
  // immutable, content-addressed byte ranges before handing them to a decoder.
  const chunks=(()=>{
    const files={"day/collar.webp":[["parts/1fe302a6b08e1eee086d5a34.part",336333],["parts/61f2ca1c3f679779445e90ca.part",336333],["parts/4600d316bb52720c3a02f1fe.part",336333],["parts/f7e30fb25df3e4b0ef70fa03.part",336333],["parts/1f7ee732c9e85c40e126802f.part",336333],["parts/f203b1ff1eae9651a1a78c00.part",336333],["parts/38912679c003a059e50e3ed4.part",336333],["parts/dcee2f362f9ebff636e42b28.part",336333],["parts/6955f4588fa2f4930e96118a.part",336328]],"day/complete-preview.webp":[["parts/3048d9d6ebbf8a114d31d523.part",260078],["parts/073feba8b17f5f7c6199e19b.part",260078]],"day/crystal-preview.webp":[["parts/7fa0b2f8369bc15953374ffa.part",274371],["parts/ae1d410621a332919aeee631.part",274371]],"day/exploded.webp":[["parts/19e34f4ebe80bd1fe9f4df25.part",322470],["parts/222d6ec7501117f91a5b34b2.part",322470],["parts/634a4e653f6ca16347d5f4aa.part",322470],["parts/38a5c4b88763eae5f2f11d44.part",322470],["parts/2228c05c257926c328b2e2d0.part",322470]],"day/extended.webp":[["parts/58371673cfd1564fc3dbc196.part",339976],["parts/42b6e0daed2a1ba32b2531a3.part",339976],["parts/652cdd3ebac944b916e39823.part",339976],["parts/e310d1f8c99ae94b2c6c2546.part",339976],["parts/0e960058b737252810f8a89b.part",339976]],"day/grain.webp":[["parts/121e4385b6caf7f34d4faab2.part",327273],["parts/5d301d87a7591c025b6673d0.part",327273],["parts/8366f42e39b0a9cabcd19906.part",327273],["parts/793458da729fe0ed1e2265aa.part",327273],["parts/9451b14075828a50b17b809b.part",327273],["parts/f929ba368df04b589ee0f4be.part",327273],["parts/4938294f067cd341b952672f.part",327273],["parts/139ade45199a0b75a6baec4f.part",327273],["parts/3f976edb3602558dd30d4da9.part",327273],["parts/c9d6bb22afa2e26e100ab920.part",327273],["parts/dfb37631be8409220ac9fc27.part",327273],["parts/23a9e0e0c424779bd51fc867.part",327273]],"day/hero.webp":[["parts/b3584f50d3cced336049e59c.part",280911],["parts/d69acb122966da99bc65e8f2.part",280911],["parts/b4d222d0eac7ddf74a4bed4d.part",280911],["parts/b508e0df5158827e4ea31486.part",280909]],"day/insert.webp":[["parts/a7ec362559f315103b6242f7.part",334289],["parts/d02bc5b897b85fde9734b1de.part",334289],["parts/029c32b654458f6c0fb2af84.part",334289],["parts/26fde16c236a6912eb31bcfe.part",334289],["parts/3cca0e7479af318a6b801655.part",334289],["parts/e68fc719a02316cff3cb726b.part",334289],["parts/02964a20c73b7a18d5f7691a.part",334286]],"day/inside.webp":[["parts/b2da5028fc26927e8472d0ca.part",327840],["parts/605bbab3a5ab910b5d32b2f1.part",327840],["parts/566b18ca4ee2fda4f32c44b9.part",327840],["parts/c9dcda643e06f3125225798a.part",327840],["parts/a4310d27c208dbb4e1e036b6.part",327840],["parts/670253966d1d8f214622ce4f.part",327840],["parts/216c788f69c8c7f8aa368a9c.part",327840],["parts/84731f9e3ae3371fc6a46327.part",327840],["parts/6934a4c505472ce7c7850db5.part",327834]],"day/joint.webp":[["parts/88a472c311da97437d20805b.part",272898],["parts/2d3667bcec218f899371645e.part",272898],["parts/f19c659e0bdb335f8784d0d9.part",272898],["parts/1caec6d1752d59f5922088a7.part",272898]],"day/locked.webp":[["parts/55662b6f9a61d52d33140f49.part",288314],["parts/528fe76014c4fa28abc249fd.part",288314],["parts/1a6b1276c525ec41becf623d.part",288314],["parts/8663e2d6051ae8a154528c9e.part",288314],["parts/4ac4bce6741b936c8c3e21af.part",288314]],"day/mirror.webp":[["parts/a8b61a3a84e3ab966babac3e.part",311626],["parts/db432476c3d52b8a7864cafd.part",311626],["parts/09035aae11ea751e146e4767.part",311626],["parts/97279890559ce0d4c39a1dc5.part",311626],["parts/f081ed49a8c411efe03fc55c.part",311626],["parts/9d8a17029f89a8a34d6db2fe.part",311626]],"day/oblique-art.webp":[["parts/f1d5d0b615d02cabdbbc40d3.part",287084],["parts/0fdce01656de77d89a04e74d.part",287084]],"day/relock.webp":[["parts/021a14168a57945372698e2a.part",303497],["parts/df38602b9dac51b246fdb2c9.part",303497],["parts/9b5c59c9d834c0a56e1055a8.part",303497],["parts/7ee62dcad05bb2cad486f343.part",303497],["parts/4e4a3504cdb806d738bb0ba3.part",303496]],"day/root.webp":[["parts/31ab4a3198218689cef11a85.part",347470],["parts/c4fa25ae0c9cec9b6ac879e2.part",347470],["parts/6d10f9b9c3b5fe7857a44162.part",347470],["parts/fc9bcc816f827a388ad56764.part",347470],["parts/9c237241b277670f39ea5829.part",347470],["parts/65796a95f517d46f573bd1aa.part",347470],["parts/839079ea5e12665571d76baa.part",347468]],"day/stem.webp":[["parts/56e4830b5833745c1574c4f1.part",342292],["parts/558b259cc17a266b61d38975.part",342292],["parts/9654a3269bf938edd92b5144.part",342292],["parts/ca105d510ac1d78a6570acc1.part",342292]],"day/tray.webp":[["parts/133220475ededa3df5636e72.part",305691],["parts/341e186f14bc9e580c48aaf1.part",305691],["parts/b5c51243ad31bf9b35dfd562.part",305691],["parts/387cf8804315a155cee6892e.part",305691],["parts/09165eba67b9d58a56d3fc84.part",305691],["parts/45726d6d2dcc5374cc04cfda.part",305691],["parts/f5576f0178fa08a1bad17a89.part",305688]],"joint/day/insert.webp":[["parts/c73647ce7ccefca4ff62a041.part",316484],["parts/f397d3a157ec134a50f1087e.part",316484],["parts/342a77386bbbe62d5d5bee00.part",316484],["parts/35aa2fb977447a9e8dc0d14e.part",316484],["parts/9cfec34a2c7b872ec754a33b.part",316484],["parts/5fd92fecc138bf7baffbd1f9.part",316484],["parts/8f980f8290d7067c965410d3.part",316484],["parts/73ba00e29431ae23710bc7f3.part",316484]],"joint/day/joint.webp":[["parts/874a7c52c15b21fda6f23ff6.part",344195],["parts/45ca0397b5d5cacd9e770001.part",344195],["parts/8ea6c0be0a1be590bcbd57d1.part",344195],["parts/da289c7a7fc5a4a3c2718271.part",344195],["parts/9a872fde401815ff1069387f.part",344195],["parts/5fa214785155a3e5a13a8236.part",344193]],"joint/day/tray.webp":[["parts/2caf5f8aac72aa2114732b4b.part",344908],["parts/21ea8a686fa18390359e9416.part",344908],["parts/7dc2ca9c4f0c7f06c1641f5e.part",344908],["parts/a79cc567dc8db2ab11775765.part",344908],["parts/57a22a084eb86d24dab0c96f.part",344908],["parts/2d9417344e3c7a603718f7bf.part",344908]],"joint/night/insert.webp":[["parts/1a8abb803b028104cee2aa48.part",314020],["parts/c8816ecbaa32d0aaa2a5d5b4.part",314020],["parts/6d23e06374bd557736e3d8d5.part",314020],["parts/75bbe545f21ec0f687337cde.part",314020],["parts/c6f3b1290e7ea7749f27ce25.part",314020],["parts/22825ff310ad2fede4c41b8c.part",314020],["parts/837a49ccb013dda37987af6d.part",314020],["parts/893b2513bc8c001d828faccd.part",314014]],"joint/night/joint.webp":[["parts/b07dfd3d15c92a2616721604.part",302108],["parts/016ed70b47e16b63a85dc9aa.part",302108],["parts/15e78dc85a13c1cb2f4f4004.part",302108],["parts/35454407904b333aabeba3c6.part",302108],["parts/f9611e97199c1952e12ddc89.part",302108],["parts/c1afff1c6d8e513e77002445.part",302108],["parts/8a2900edd883ee59184d5c2c.part",302106]],"joint/night/tray.webp":[["parts/7e396b927a4cfefc44864025.part",346856],["parts/6f0a4f173e6605cd6f7f1f93.part",346856],["parts/9694819d3c0d05efc50d86ed.part",346856],["parts/cb23e34c5699b9514a073bdf.part",346856],["parts/f25e6eeb022f526e189dcb7a.part",346856],["parts/7a01842d62ec570777e027c7.part",346856]],"media/day-joint-a-compact.mp4":[["parts/456152a7e735271f6684e988.part",347163],["parts/6d2c7067661f4b2a5711fb1c.part",347144],["parts/8feb4f4bd49f39baf6abc55f.part",347142]],"media/day-joint-a.mp4":[["parts/3de150b15b78b7b6d194bed4.part",320177],["parts/fae5256ec23dc5241114352f.part",320158],["parts/64b7c2d0c404b03047f4ffad.part",320158],["parts/f3ab3b01e113a802a16a574e.part",320158],["parts/6629461ef99fa71eee943267.part",320158],["parts/e9426f12719fe48ad6af461d.part",320158],["parts/4de330960bd075caacb528ab.part",320158],["parts/9ea05be0e52ea0e0b42ded37.part",320157]],"media/day-joint-ar-compact.mp4":[["parts/aae1b3c5ecab8585f3e36c36.part",346472],["parts/ca933c8059e107009f813726.part",346453],["parts/b27895273cf1aa0f0977372d.part",346452]],"media/day-joint-ar.mp4":[["parts/4e20fcd1e7e7ddefec073d66.part",318857],["parts/11b5074c61fe462d76c11593.part",318838],["parts/bc96d658643331b2c7d64b4a.part",318838],["parts/aa737b81a6a05b77e605c2fd.part",318838],["parts/daf0398b0573fa82d4349f91.part",318838],["parts/f70b7f899b32d47392609e93.part",318838],["parts/45955605f3484d12bb3dfc49.part",318838],["parts/b3ea033c2d1a1320890714cd.part",318831]],"media/day-joint-b-compact.mp4":[["parts/fcaac7f2d6e54f002cd9748d.part",282156],["parts/39d738d797fd117ba0697526.part",282137],["parts/ea877e08794808815cb79be6.part",282137],["parts/bdd08aff179401874bfeeff1.part",282134]],"media/day-joint-b.mp4":[["parts/9197133b8e806d27af5130be.part",341253],["parts/22749954cbd6f4ec635bdaba.part",341234],["parts/782fe99efcce7781e0e9fc13.part",341234],["parts/bccd170c78b1b39b292ca6da.part",341234],["parts/a2a694781d0762ea0a6bc674.part",341234],["parts/31f4397784ed03ce0ca3bbfd.part",341234],["parts/2d34a3e17241309978e1abda.part",341234],["parts/7c1755671fa1fdcf99706f30.part",341234],["parts/df1af6546bbaa7e7ab6e6bb2.part",341227]],"media/day-joint-br-compact.mp4":[["parts/2f3ab44d0529f530c40a6820.part",275881],["parts/92f1f2f0aff95e380be2bcfc.part",275862],["parts/6e96237fecda411b4e499260.part",275862],["parts/452c72beb7e3fabb9a575bab.part",275859]],"media/day-joint-br.mp4":[["parts/c4aec62f495fd5fa94a6db95.part",333593],["parts/b5b301735f754c1a879e7180.part",333574],["parts/b0731b1ee9d3891762b79be8.part",333574],["parts/76007144310402122a1394ba.part",333574],["parts/577c680fabdfb30fa9975cdc.part",333574],["parts/978a56f1f3b84da46b695c50.part",333574],["parts/1512e380f678f3c30b48a2f6.part",333574],["parts/b9fcc5a2eb34cbea8adcfebd.part",333574],["parts/88da4f9b5d34839f86e223ea.part",333573]],"media/day-stage.mp4":[["parts/c098d578ba216afedc8e5bb1.part",348631],["parts/143d1e22addd487facbc3563.part",348631],["parts/6ab79a8a6823484dfee6e96e.part",348631],["parts/448d97a736bc0a8af48a4ddd.part",348631],["parts/baf15978e606b1f62d58a8da.part",348631],["parts/0063ad67d97d22fbd05da63c.part",348631],["parts/ccc9f7e0ddb555c77970e931.part",348631],["parts/a875f835ee70497347ef295f.part",348631],["parts/b9ffcdd21cdbd7ae17448a09.part",348631],["parts/2d44d7d3a6366a09e859c1d8.part",348631],["parts/0f80bacd7f3613ae470ec4a2.part",348631],["parts/c7cfaf77b430b55d9d31ab24.part",348631],["parts/a12c0d512fa595f3340685cf.part",348631],["parts/180efb691fc858e3d002d745.part",348631],["parts/2844106623f4af62e714877d.part",348631],["parts/d15705e849a7d64838fe44cd.part",348631],["parts/fa93377c4b11b62224336982.part",348631],["parts/fd2643feb7ee8b81daea8192.part",348631],["parts/1abc117c4109169bd52a1b16.part",348631],["parts/a778b38170ad94ebc3683fe9.part",348631],["parts/fe548eabe79fd736e826c1e4.part",348631],["parts/573be91aaae6a544fa9e9029.part",348631],["parts/4ecef6f6f5a4a297f914e005.part",348631],["parts/368f15fe32d6f8ea81cdb164.part",348631],["parts/1c76060a1b0c165734dc6192.part",348631],["parts/2ebf06df2fc7403073cfb41d.part",348631],["parts/176d9e321cc8409ccc267d80.part",348631],["parts/45b686fbdaed544d8b56b2a4.part",348631],["parts/35ca5675183748f9fbc4d247.part",348631],["parts/6ac96b30a0720182fa903e17.part",348631],["parts/5e8d634bdbd1d254201c00d2.part",348631],["parts/0a03556d5f866a13a26ce3f6.part",348631],["parts/5bb5f606a6dbba0c3000153c.part",348631],["parts/c9868a3ee7888efc8452b3c2.part",348631],["parts/50950c6ed846a7fc2fef4cdd.part",348631],["parts/753eea0dccc6d31dc38134d1.part",348631],["parts/b718d39380967b17d8f49ecd.part",348631],["parts/5b710c228c64cd18691e5c48.part",348631],["parts/6c1ad618edfde588f8a10f83.part",348631],["parts/3bb5022aefea26e47fe17fb7.part",348631],["parts/c82e13331ff60517bc91d055.part",348631],["parts/600f966443e12d1118c7db5f.part",348631],["parts/ed4315ce3738852fb9ce52ab.part",348631],["parts/ac8ddc956577f1fc540b69c4.part",348631],["parts/2340796732eb394a687e7412.part",348631],["parts/9eae9d32f6efe39d303827e2.part",348631],["parts/a2ac756944d159b3a825aa5a.part",348631],["parts/54495d8233d383615e44240a.part",348631],["parts/a23ab288d1a4d647f21c6aaa.part",348595]],"media/night-joint-a-compact.mp4":[["parts/2355e22f95691a82c8744236.part",269079],["parts/904f5c2bb6b4d7431b65e35b.part",269060],["parts/21024b881d1cfccb2bd0331d.part",269060],["parts/e3fb5df82773dba993c6b2c5.part",269060]],"media/night-joint-a.mp4":[["parts/f8f6459d740a242a2c8e91a4.part",326153],["parts/95d469c5a5732df3097e7be1.part",326134],["parts/96def076457d2b7553bda81d.part",326134],["parts/966b03fa55e2ff13ac66cb5e.part",326134],["parts/8576769b80a90f62d885be01.part",326134],["parts/35e56d07a9b81622f3eb5da1.part",326134],["parts/ecfdf6b89c7b881a52b1e16d.part",326134],["parts/ef472c58fe56cec37155b16f.part",326127]],"media/night-joint-ar-compact.mp4":[["parts/a034ce31acc5be246eb1922b.part",271385],["parts/1461374b824cd9cb7453be41.part",271366],["parts/36fc43d1233088018ab0c0c3.part",271366],["parts/5a2bd8d8ac301b7454f59de5.part",271365]],"media/night-joint-ar.mp4":[["parts/a077e7aa33b5e492d413bd5c.part",325670],["parts/d270b07260f9dd7463ab6dd0.part",325651],["parts/25ea8425cf28bea347fdd67c.part",325651],["parts/8c3119fd1f2719cede379e64.part",325651],["parts/370e83a606ddfce607910fbc.part",325651],["parts/bd16488fc145c68f97d96c0f.part",325651],["parts/9dbedde2c9f3908b6d7da8cf.part",325651],["parts/9ae850a974682a0bb65cf189.part",325649]],"media/night-joint-b-compact.mp4":[["parts/cf3b8198b851c95ae7898483.part",280271],["parts/d50c5bb5813f6aa0c2705ece.part",280252],["parts/81683769de74247894d07d4b.part",280252],["parts/bc1abb9dd0b2c1121db0b853.part",280250]],"media/night-joint-b.mp4":[["parts/1737926a876f39f912716dba.part",344656],["parts/bf66257ff500d5d66d3ba658.part",344637],["parts/5a65d4d0285651da9db46379.part",344637],["parts/de963705fbd464af61ccd082.part",344637],["parts/d813a536b5dec646f54b070e.part",344637],["parts/713ad502e6f25b0f918324a1.part",344637],["parts/6e36ecdbc0530bb7a5120a3c.part",344637],["parts/ff2e00456a24116686606356.part",344637],["parts/6d03217510f3366cafeb7978.part",344631]],"media/night-joint-br-compact.mp4":[["parts/6675f8ce9ef51ee390491bdb.part",275457],["parts/7ba8f66c0b5da3fdcab5a54e.part",275438],["parts/6e083d7a1cdd5e0b0adeb2cf.part",275438],["parts/f2ab2b857dfd6800ce0d2e94.part",275435]],"media/night-joint-br.mp4":[["parts/2e58487017547b5e847e8ec0.part",340088],["parts/d5a6a0398b3113d85752b590.part",340069],["parts/b360581b4889319dfb2db1d9.part",340069],["parts/7e9fd933e375c9fbc2029e54.part",340069],["parts/5fcc28080494807b28f52a5d.part",340069],["parts/783586427c38308ff3f56226.part",340069],["parts/d6406d68344da03f9e90b7bd.part",340069],["parts/14c5a166ca4442c226e3c538.part",340069],["parts/d53d73c8620a1930b90b0a62.part",340063]],"media/night-stage.mp4":[["parts/6805236cc907e27e1eb78f8e.part",348152],["parts/66a78ea3e16e49e1fe7b0532.part",348152],["parts/34b25709b64ced92fe9c13da.part",348152],["parts/336a005d42538f908c60ba2c.part",348152],["parts/d10fec4e19e88bea382c1898.part",348152],["parts/b3b83503efcd17c8948f6f1b.part",348152],["parts/a8ae972f3c30fc1f61b1d4a7.part",348152],["parts/3fd23bbd505f32a3137edc90.part",348152],["parts/2a5f3a550dc7ea820249be41.part",348152],["parts/94ae8b987179da6db147b163.part",348152],["parts/1beb393736c8ece5e3ecb186.part",348152],["parts/882de66cd4d947fde7b89d7f.part",348152],["parts/01f0f3bc2eb4d1ed7133f4c8.part",348152],["parts/c7516bd349f69d4b4c2886f5.part",348152],["parts/7bff7de81508b8b1ed890273.part",348152],["parts/7aa0a1276b2ff1e6eb2f494e.part",348152],["parts/c21054dae38c00683dcbbd7d.part",348152],["parts/f21957f92abfc233250cc77d.part",348152],["parts/47b76f81d4ce04033bd57b37.part",348152],["parts/10078dbdf881e953e9b3bba3.part",348152],["parts/30b8c51373a140d8fd094140.part",348152],["parts/cb5b8f5f6b973ca54044f08a.part",348152],["parts/ccc9f3a610cde728b504b572.part",348152],["parts/7aadb7475da42ea17dad353c.part",348152],["parts/428c4eb9364aed7ba1503028.part",348152],["parts/3497724deca798b5f85d7e38.part",348152],["parts/cdcbc599e9da792811e94156.part",348152],["parts/36e90809ba4c002172d44382.part",348152],["parts/105063834ef0c4f8631bbf1e.part",348152],["parts/334a58e72c69e5e48811bea6.part",348152],["parts/e243ad8ad39140bf18e4cef7.part",348152],["parts/a0e4e545ba65cc2b90b41749.part",348152],["parts/e0cb8218ae4e3894441974ac.part",348152],["parts/850509c78794731d1fcac24a.part",348152],["parts/462171c4310ccd886057d9a1.part",348152],["parts/b5e9e7305576c14e79dc2cc1.part",348152],["parts/1118bf738d8b7921675cd0b3.part",348152],["parts/bdc18b652015237aaf6cc907.part",348152],["parts/1b7f6a7c04e9aa2b1204ecba.part",348152],["parts/18b68040a1d16da82de15eef.part",348152],["parts/bc134ff64b20de6e6e354640.part",348152],["parts/59466ea932c5eaa616815192.part",348152],["parts/f984645407fe3c696b9c70f6.part",348152],["parts/fce75737f9c9c7e22f0c99c2.part",348152],["parts/ca4a10566a9b844849ec62aa.part",348152],["parts/e094d2bf2cba1f60b4ef100b.part",348152],["parts/0c35f3d9f27d09f30aafdaaf.part",348152],["parts/cc099642fd7006a1013eb8c0.part",348135]],"night/collar.webp":[["parts/72f20f2b2cd3a682fc00fcfb.part",331852],["parts/a8e49af449bdb986d8dc9d1d.part",331852],["parts/885e51c6cb65d004d3b654f5.part",331852],["parts/2c2b93bf490f5ea3deebb4cf.part",331852],["parts/b92b048c99be3a5dc1ee6406.part",331852],["parts/4d2373d5ff6b437f8393e844.part",331852],["parts/8409c1533c374245bf6e8d72.part",331852],["parts/a007b67527c37df23195298f.part",331852],["parts/46141d9dbe86222318583205.part",331844]],"night/exploded.webp":[["parts/0e937f856012f56281c216be.part",325093],["parts/be42763625404cac712c129d.part",325093],["parts/ca133fec60ff332017dc8d11.part",325093],["parts/84bd7d7fdbe83b73b0039bbb.part",325093],["parts/602e48edc2cfef74756bd22f.part",325092]],"night/extended.webp":[["parts/0efbcb1e507a421292b2ca9b.part",342857],["parts/412fa5bab204f9bd1f38d0db.part",342857],["parts/c522e798ba0e48ba6caeaba2.part",342857],["parts/dab2b0fc2032840219dfe41c.part",342857],["parts/9fcc4ce72d372b94484cb181.part",342856]],"night/grain.webp":[["parts/356e12a6c15ac162c7863532.part",334818],["parts/65c7b7e130766b4ea5a38fe9.part",334818],["parts/fa40755a12fde3c5c2f578d5.part",334818],["parts/99c94f9b1f583965a3ea5d11.part",334818],["parts/2fba0050a136cf17513d5a5b.part",334818],["parts/61ca7fcf2182ff836a7589d1.part",334818],["parts/87a7d33f2731fe8b71fdef09.part",334818],["parts/22eb06e0d43860f9529767f7.part",334818],["parts/f35941e4d9f585ca4367ef9f.part",334818],["parts/d3505946d14c0835ec0a7b3b.part",334818],["parts/436b6e7aeb0f61e4dccab92f.part",334818],["parts/f950a70fb70ad69f35ba9929.part",334818]],"night/insert.webp":[["parts/9e517fc0015ee00433dcb789.part",332509],["parts/cec69a0af189e1d6c3091350.part",332509],["parts/a0f1f1bd93ecd7e482e9e4dc.part",332509],["parts/af78ba5d3b420b997ea29f56.part",332509],["parts/57c3cde5e38f8824bdbd77a2.part",332509],["parts/54b7bc67f22e26be098390fa.part",332509],["parts/cdb83f73327ebd333a8a2577.part",332508]],"night/inside.webp":[["parts/1808f6c410e70b48e2fcac25.part",326907],["parts/fea0d02b2ad8a7f907184ef6.part",326907],["parts/89ed418808a560141ec2c0c8.part",326907],["parts/f10ceed029703cbc65260b9b.part",326907],["parts/a33eee4ce98ff23f56d8e852.part",326907],["parts/95646d6ab8e256fe52d06400.part",326907],["parts/37bbef877da53b6c19b6327c.part",326907],["parts/204a93f45d5781772b01fa6b.part",326907],["parts/453e69971779a4acf92a2205.part",326900]],"night/joint.webp":[["parts/73d42018f5e558d132967223.part",346009],["parts/9922728b28c682def0418692.part",346009],["parts/6f981d88144ec4eed688c0b5.part",346008]],"night/locked.webp":[["parts/c6b234dcc4128ae440ff20e9.part",291099],["parts/0cedf961a894f1ed667e0f60.part",291099],["parts/644e2fca627e006852fba2bc.part",291099],["parts/f2d122debc85a3017d35b845.part",291099],["parts/f3281df747899a3d9f2b8d82.part",291098]],"night/mirror.webp":[["parts/d1a6863fceaf13e94e143b50.part",298568],["parts/be87f0a9194a0dca2ea85e19.part",298568],["parts/9398211a9b14b081331a71cf.part",298568],["parts/9f1ed5190e75a7b79207005a.part",298568],["parts/58322eec9ecf8b362dd667fc.part",298568],["parts/feb2744e23d21db033edb4aa.part",298564]],"night/relock.webp":[["parts/97080f3da9d81053834b1f78.part",305673],["parts/36aa83b20ad2744ee4e63df3.part",305673],["parts/1c6609d7a89fb5e8bb83848e.part",305673],["parts/f3a8ffcaa1e78d10ba039db3.part",305673],["parts/274e02991a638ea037a70d83.part",305670]],"night/root.webp":[["parts/07aeef9dd100cd4d9d24b9c2.part",317617],["parts/135250537b86256c73a89e60.part",317617],["parts/741e1681c6193cec4dc13d2b.part",317617],["parts/62869a5bc011d3042b23c49f.part",317617],["parts/f4635d9074269b5290ae118c.part",317617],["parts/54ef8560a3bfbedc7d3e3b94.part",317617],["parts/e90feaff6d4ee70e01475c4f.part",317617],["parts/c1dbf38d7c4ab6f8d44b6add.part",317611]],"night/stem.webp":[["parts/3b8619c4ed64976651cd0ad2.part",343725],["parts/6d339e6c9b5a006141847176.part",343725],["parts/3e44002c43aedd737e98f462.part",343725],["parts/3a1fd9c40db1c2f555253b4b.part",343723]],"night/tray.webp":[["parts/95d9d7551a210ff33ba2fcfb.part",339693],["parts/9aecbebf5f264793dd5c23ec.part",339693],["parts/83f12fe68d8578e42fb1b7c4.part",339693],["parts/515908cd5fb73f0ac8525eda.part",339693],["parts/f11e1ef8cfb460681c8cd26b.part",339693],["parts/c37aaecbd5650bf467f7f520.part",339691]],"media/day-stage-compact.mp4":[["parts/6514af17e817417dcae889d1.part",344594],["parts/949e17cfb69ec7b9e5c3129d.part",344594],["parts/a709f0c5531ff09119a04613.part",344594],["parts/b54e6ed65f4361abee922cbd.part",344594],["parts/014fb44433a7cb4634eaf0e7.part",344594],["parts/5be79e05596fa914a2bbd1e8.part",344594],["parts/24f0f45c35cb97bb9221e88d.part",344594],["parts/8575270563abf327c79d025a.part",344590]],"media/night-stage-compact.mp4":[["parts/a9c4d213b2944ac2203f926f.part",320035],["parts/4f5741eb2adabcd49365b703.part",320035],["parts/0327d5322978582d1bdde335.part",320035],["parts/ed4e2b13138e3b15ccce7e81.part",320035],["parts/670db86c7791a2cb3f708166.part",320035],["parts/d813baadeb06aa8343148b68.part",320035],["parts/e0621e064a68cf2951c9c121.part",320035],["parts/3ea0b15bd40ce81651d6d251.part",320035],["parts/3f8e36d5f2a3fcb5db12376c.part",320034]]};
    const jobs=new Map(), cache=new Map(), queue=[], pictures=new WeakMap();
    let total=0, active=0, parallel=5;
    const split=name=>Object.hasOwn(files,name);
    const aborted=()=>new DOMException('Cancelled','AbortError');
    const mime=name=>name.endsWith('.mp4')?'video/mp4':name.endsWith('.webp')?'image/webp':'image/jpeg';
    function remember(name,blob){
      if(cache.has(name))return;
      cache.set(name,blob);total+=blob.size;
      while(total>48*1024*1024 && cache.size>1){
        const first=cache.keys().next().value;
        total-=cache.get(first).size;cache.delete(first);
      }
    }
    function pump(){
      while(active<parallel && queue.length){
        const next=queue.shift();
        if(next.job.signal.aborted){next.reject(aborted());continue}
        active++;
        read(next).then(next.resolve,next.reject).finally(()=>{active--;pump()});
      }
    }
    async function read({part:[path,size],job}){
      for(let i=0;i<3;i++){
        if(job.signal.aborted)throw aborted();
        const stop=new AbortController(),abort=()=>stop.abort();
        job.signal.addEventListener('abort',abort,{once:true});
        // Slow transfers still making progress must not restart from zero.
        let timeout=setTimeout(abort,65000);
        try{
          const response=await fetch(path,{signal:stop.signal,credentials:'same-origin',cache:i?'reload':'default',referrerPolicy:'no-referrer'});
          if(!response.ok)throw Error('Fragment unavailable');
          if(!response.body?.getReader){
            const bytes=await response.arrayBuffer();
            if(bytes.byteLength!==size)throw Error('Fragment length');
            return bytes;
          }
          const reader=response.body.getReader(),bytes=new Uint8Array(size);
          let at=0;
          for(;;){
            const {value,done}=await reader.read();
            if(done)break;
            if(!value.length)continue;
            clearTimeout(timeout);timeout=setTimeout(abort,65000);
            if(at+value.length>size){abort();throw Error('Fragment length')}
            bytes.set(value,at);at+=value.length;
          }
          if(at!==size)throw Error('Fragment length');
          return bytes.buffer;
        }catch(e){
          if(job.signal.aborted)throw aborted();
          if(i===2)throw e;
          await new Promise(done=>setTimeout(done,230*(i+1)));
        }finally{clearTimeout(timeout);job.signal.removeEventListener('abort',abort)}
      }
    }
    async function run(job){
      const parts=files[job.name], buffers=new Array(parts.length);
      const size=parts.reduce((n,p)=>n+p[1],0);
      let index=0,loaded=0;
      async function worker(){
        while(index<parts.length){
          if(job.signal.aborted)throw aborted();
          const i=index++;
          buffers[i]=await new Promise((resolve,reject)=>{
            queue.push({part:parts[i],job,resolve,reject});
            queue.sort((a,b)=>a.job.priority-b.job.priority);
            pump();
          });
          loaded+=buffers[i].byteLength;
          job.percent=Math.floor(100*loaded/size);
          for(const client of job.clients)client.progress?.(job.percent);
        }
      }
      await Promise.all(Array.from({length:Math.min(4,parts.length)},worker));
      if(job.signal.aborted)throw aborted();
      const blob=new Blob(buffers,{type:mime(job.name)});
      if(blob.size!==size)throw Error('Incomplete media');
      remember(job.name,blob);
      return blob;
    }
    function load(name,signal,priority=1,progress){
      if(signal?.aborted)return Promise.reject(aborted());
      if(cache.has(name)){
        const item=cache.get(name);
        cache.delete(name);cache.set(name,item);
        return Promise.resolve(item);
      }
      let job=jobs.get(name);
      if(!job || job.signal.aborted){
        const controller=new AbortController();
        job={name,signal:controller.signal,controller,priority,clients:new Set(),percent:0};
        jobs.set(name,job);
        job.task=run(job).finally(()=>{
          if(jobs.get(name)===job)jobs.delete(name);
          job.controller.abort();pump();
        });
      }
      job.priority=Math.min(job.priority,priority);
      return new Promise((resolve,reject)=>{
        const client={progress};
        job.clients.add(client);
        if(job.percent)progress?.(job.percent);
        function cancel(){
          if(job.clients.delete(client)&&!job.clients.size)job.controller.abort();
          reject(aborted());
        }
        signal?.addEventListener('abort',cancel,{once:true});
        job.task.then(resolve,reject).finally(()=>{
          job.clients.delete(client);signal?.removeEventListener('abort',cancel);
        });
      });
    }
    function detach(img){
      const old=pictures.get(img);
      if(!old)return;
      old.stop?.abort();
      if(old.url)URL.revokeObjectURL(old.url);
      pictures.delete(img);
    }
    function show(img,name){
      if(!split(name)){
        detach(img);delete img.dataset.packed;img.src=assetURL(name);return;
      }
      const prev=pictures.get(img);
      prev?.stop?.abort();
      const record={stop:new AbortController(),url:prev?.url};
      pictures.set(img,record);
      const apply=blob=>{
        if(pictures.get(img)!==record)return;
        const old=record.url;
        record.url=URL.createObjectURL(blob);
        img.dataset.packed=name;img.src=record.url;
        if(old)URL.revokeObjectURL(old);
      };
      if(cache.has(name))apply(cache.get(name));
      else load(name,record.stop.signal,img===large?0:1).then(apply,()=>{
        if(pictures.get(img)!==record)return;
        delete img.dataset.asset;
        if(img===large)full.removeAttribute('aria-busy');
      });
    }
    async function decoded(img,name,signal){
      if(!split(name)){img.src=assetURL(name);return img.decode()}
      const blob=await load(name,signal,0);
      if(signal?.aborted)throw aborted();
      const url=URL.createObjectURL(blob);
      try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
    }
    return {split,load,show,decoded,detach,pace:()=>{parallel=2}};
  })();
  const photoSource=(path,signal,priority)=>chunks.split(path)
    ? chunks.load(path,signal,priority) : Promise.resolve(assetURL(path));
  function showAsset(img,name){
    if(img.dataset.asset===name)return false;
    if(img===large)full.setAttribute('aria-busy','true');
    img.dataset.asset=name;
    chunks.show(img,name);
    return true;
  }
  function showFramed(img) {
    const key=img.dataset.framed;
    const stem=photoDir()+key;
    if(img.sizes)img.srcset=assetURL(stem+'-sm.webp')+' 1200w, '+assetURL(stem+'-art.webp')+' 2560w';
    showAsset(img,filename(key));
  }
  const filename = key => photoDir()+key+(compact.matches && devicePixelRatio<2.2 ? '-sm' : '-art')+'.webp';
  const preload = new Map();
  function warm(keys) {
    keys.forEach(k => {
      const path=filename(k);
      if(preload.has(path)) return;
      const img=new Image();
      preload.set(path,img);
      if(chunks.split(path))chunks.load(path,null,3).catch(()=>preload.delete(path));
      else img.src=assetURL(path);
    });
  }
  const groups = new Map([[$('#views'),Object.keys(shots).slice(0,5)]]);
  const nearby=new Set(),waitToWarm=new WeakMap();
  // Let a direct navigation pass through intermediate plates without
  // fetching every angle or every gallery spread on the way.
  let toCamera=false,endJump;
  document.addEventListener('click',e=>{
    clearTimeout(endJump);
    toCamera=!!e.target.closest('a[href="#joint"]');
    if(toCamera)endJump=setTimeout(()=>{toCamera=false},6400);
  },true);
  for(const event of ['wheel','touchstart','keydown'])document.addEventListener(event,()=>{toCamera=false},{passive:true,capture:true});
  const near = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      clearTimeout(waitToWarm.get(target));
      if(isIntersecting){
        nearby.add(target);
        if(!navigator.connection?.saveData)waitToWarm.set(target,setTimeout(()=>{
          if(nearby.has(target)&&!toCamera)warm(groups.get(target));
        },380));
      }else nearby.delete(target);
    }
  },{rootMargin:'-10% 0px'});
  groups.forEach((_,el)=>near.observe(el));

  function menu(open) {
    bar.classList.toggle('open',open);
    $('#hamburger').setAttribute('aria-expanded',String(open));
  }
  $('#hamburger').onclick=e=>{
    menu(!bar.classList.contains('open'));
    if(!e.detail && bar.classList.contains('open'))nav[0].focus({preventScroll:true});
  };
  document.addEventListener('click',e=>{if(!e.target.closest('.tools')) menu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&bar.classList.contains('open')){
      menu(false);$('#hamburger').focus({preventScroll:true});
    }
  });
  bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))menu(false)});
  function changePhoto(el,key,animate) {
    el.alt=shots[key][Number(en)];
    if(!showAsset(el,filename(key)))return;
    if(!animate || reduced.matches || document.hidden)return;
    el.classList.remove('swap');
    void el.offsetWidth;
    el.classList.add('swap');
  }
  // 16:9 capture coordinates. Each Y is the measured 88% alpha edge at X.
  // The fitted gate can trim empty rows only. The projection stays isotropic.
  const gates={
    front:  [.894,.254,[.3456,.398],[.604,.559]],
    back:   [.894,.254,[.3456,.383],[.604,.535]],
    side:   [.894,.212,[.3456,.402],[.604,.576]],
    iso:    [.740,.258,[.36,.371],[.603,.588]],
    oblique:[.916,.612,[.396,.431],[.66,.458]]
  };
  const stage=$('.viewstage'), overview=$('#viewImg');
  function leaders() {
    const {width:w,height:h}=stage.getBoundingClientRect();
    if(!w||!h)return;
    const mobile=matchMedia('(max-aspect-ratio:4/5) and (orientation:portrait)').matches;
    const [span,rise,...points]=gates[view], oblique=view==='oblique';
    const deg=mobile?(oblique?-63:-80):0;
    const rad=deg*Math.PI/180, cos=Math.cos(rad), sin=Math.sin(rad);
    const links=[$('.condyles'),$('.sleeve')];
    const spare=2*links[0].offsetHeight+Math.min(80,h*.1);
    // Measured projected lengths in units of the uncropped sensor width.
    const width=mobile?Math.min(h*.917/(oblique?.977:view==='iso'?.733:.882),w*2.02)
      :Math.min(w*.904/span, Math.max(.5*h,h-spare)/(rise*9/16));
    const height=width*9/16;
    const gateH=Math.min(height,mobile?w:h);
    overview.style.width=width+'px';
    overview.style.height=gateH+'px';
    overview.style.transform='translate(-50%,-50%) rotate('+deg+'deg)';
    points.forEach(([u,v],i)=>{
      const du=(u-.5)*width,dv=(v-.5)*height;
      const sign=i?1:-1;
      const x=w/2+du*cos-dv*sin+sign*5*(-sin),y=h/2+du*sin+dv*cos+sign*5*cos;
      const link=links[i];
      const left=mobile?(i?w*.815:w*.185):x;
      link.style.left=left+'px';
      const from=link.offsetTop+(i===Number(mobile)?link.offsetHeight:0);
      const line=stage.querySelectorAll('.view-lines g')[i];
      line.firstElementChild.setAttribute('d','M'+left+' '+from+'V'+y+'H'+x);
      line.lastElementChild.setAttribute('cx',x);
      line.lastElementChild.setAttribute('cy',y);
    });
  }
  new ResizeObserver(leaders).observe(stage);
  function angle(key,animate=true) {
    view=key;
    $('.viewstage').dataset.angle=key;
    all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)));
    all('#views [data-full]').forEach(b=>b.dataset.full=key);
    changePhoto($('#viewImg'),key,animate);
    leaders();
  }
  // REV-06: a gesture selects a shot. Only decoded camera frames move.
  function makeCamera() {
    const section=$('#joint'), stage=$('#joint .jointImage');
    const surface=$('#jointPath'), ctx=surface.getContext('2d');
    const zoom=$('#joint .zoom'), buttons=all('#joint [data-detail]');
    const stops=[0,84,186], keys=['joint','insert','tray'];
    const keyAt=f=>keys[f<42?0:f<135?1:2];
    const photo=(i,mode=theme,version='')=>'joint/'+mode+'/'+keys[i]+version+'.webp';
    const variant=()=>compact.matches?'-sm':'-art';
    function clip(from,to){
      const base='media/'+theme+'-joint-'+(Math.min(from,to)===0?'a':'b')+(from>to?'r':'');
      const hd=base+'.mp4', small=base+'-compact.mp4';
      if(!/^https?:$/.test(location.protocol))return hd;
      // Reuse the exact prefetched segment across transient bandwidth changes.
      const loaded=prepared?.dataset.clip;
      if((loaded===hd || loaded===small) && !prepared.error)return loaded;
      const net=navigator.connection;
      const narrow=net?.saveData || ['slow-2g','2g','3g'].includes(net?.effectiveType) ||
        (net?.downlink>0 && net.downlink<3);
      const gate=stage.getBoundingClientRect().width * (devicePixelRatio||1);
      const phone=compact.matches && innerWidth<innerHeight && gate>0 && gate<=1296;
      return narrow || phone ? small : hd;
    }
    const delta=()=>section.getBoundingClientRect().top-bar.offsetHeight;
    const aligned=()=>Math.abs(delta())<=2;
    const phase=p=>section.dataset.phase=p;
    const busy=()=>section.dataset.phase!=='idle';
    const stamp=()=>performance.now();
    const stills=new Map();
    let poster=$('#jointImg'), shot=0, dest=0, frameNo=0, near=false;
    let prepared=null, flight=null, drift=0, focusAfter=false, anchor=null, holding=false;
    let viewWidth=innerWidth, viewHeight=innerHeight;
    let direction=1, lastOffset=delta(), wanted=0, until=0, wired=false, touch=null;
    let fromTouch=false, tailLimit=0, tailTime=0;
    let wheelTime=-Infinity, wheelSum=0, wheelPeak=0, wheelSign=0, spent=false;
    const setTarget=i=>{dest=i;section.dataset.targetFrame=String(stops[i])};
    phase('idle'); setTarget(0);

    function caption(f) {
      detail=keyAt(f);
      zoom.dataset.full=detail;
      poster.alt=shots[detail][Number(en)];
      label(surface,poster.alt);
      buttons.forEach(b=>{
        const chosen=b.dataset.detail===detail;
        b.parentElement.classList.toggle('chosen',chosen);
        b.setAttribute('aria-expanded',String(chosen));
      });
    }
    // A decoded poster is swapped atomically. A late request cannot rewind
    // the camera or expose the other studio during a theme change.
    function loadStill(i,mode=theme,version=variant()){
      const url=photo(i,mode,version);
      if(stills.has(url))return stills.get(url);
      const img=new Image();
      const entry={img,url,ready:false};
      stills.set(url,entry);
      img.decoding='async';
      img.fetchPriority='high';
      entry.task=chunks.decoded(img,url).then(()=>{
        entry.ready=true;
        if(stills.size>4){
          for(const [k,v] of stills){
            if(k!==url && v.ready && v.img!==poster)stills.delete(k);
            if(stills.size<=4)break;
          }
        }
        return entry;
      },()=>{
        stills.delete(url);
        if(version==='-sm')return loadStill(i,mode,'-art').task;
        if(version==='-art')return loadStill(i,mode,'').task;
        return null;
      });
      return entry;
    }
    function presentStill(){
      if(!near || flight)return;
      const i=shot, mode=theme, size=variant();
      const apply=result=>{
        if(!result || flight || !near || i!==shot || mode!==theme || variant()!==size)return;
        const {img,url}=result;
        if(poster!==img) {
          img.id='jointImg';img.dataset.asset=url;
          img.width=img.naturalWidth;img.height=img.naturalHeight;
          poster.replaceWith(img);poster=img;
        }
        poster.hidden=false;surface.hidden=true;
        surface.setAttribute('aria-hidden','true');
        frameNo=stops[i];caption(frameNo);
        section.dataset.studio=mode;
        section.dataset.frame=String(frameNo);
        section.dataset.camera='still';
      };
      const entry=loadStill(i);
      if(entry.ready)apply(entry);else entry.task.then(apply);
    }
    // A clip is only ~1.5 s long. With a slow link native playback can
    // repeatedly starve, even when the first few frames are ready. Buffer
    // only the requested segment, letting the previous still stay visible.
    // Local file:// previews use native video URLs and require no server.
    const transfers=new WeakMap();
    function buffer(video,url){
      if(!/^https?:$/.test(location.protocol)){
        video.src=assetURL(url);video.load();return;
      }
      const state={ratio:'…'};
      transfers.set(video,state);
      if(chunks.split(url)){
        const request=state.request=new AbortController();
        const read=src=>chunks.load(src,request.signal,0,percent=>{
          state.ratio=percent+'%';
          if(state.info)state.info.textContent=state.ratio;
        });
        state.task=read(url).catch(e=>{
          if(!request.signal.aborted&&url.endsWith('-compact.mp4'))return read(url.replace('-compact.mp4','.mp4'));
          throw e;
        }).then(blob=>{
          if(request.signal.aborted)return false;
          state.request=null;state.url=URL.createObjectURL(blob);
          video.src=state.url;video.load();return true;
        },()=>false);
        return;
      }
      state.task=new Promise(resolve=>{
        function get(src){
          const request=state.request=new XMLHttpRequest();
          request.open('GET',assetURL(src));
          request.responseType='blob';
          request.timeout=45000;
          request.onprogress=e=>{
            if(e.lengthComputable)state.ratio=Math.floor(100*e.loaded/e.total)+'%';
            if(state.info)state.info.textContent=state.ratio;
          };
          request.onloadend=()=>{
            state.request=null;
            if((request.status===404 || request.status===410) && src.endsWith('-compact.mp4')){
              get(src.replace('-compact.mp4','.mp4'));return;
            }
            if(request.status>=200 && request.status<300 && request.response?.size){
              state.url=URL.createObjectURL(request.response);
              video.src=state.url;video.load();
            }
            resolve(!!state.url);
          };
          request.send();
        }
        get(url);
      });
    }
    function dispose(video){
      if(!video)return;
      const state=transfers.get(video);
      state?.request?.abort();
      if(state?.url)URL.revokeObjectURL(state.url);
      video.pause();video.removeAttribute('src');video.load();video.remove();
    }
    function decoder(url){
      if(prepared && prepared.dataset.clip===url && !prepared.error)return prepared;
      dispose(prepared);
      const video=document.createElement('video');
      video.dataset.clip=url;
      video.className='jointDecoder';video.setAttribute('aria-hidden','true');
      video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='auto';
      video.disablePictureInPicture=true;
      stage.append(video);
      buffer(video,url);
      return prepared=video;
    }
    function prime(){
      if(!near || busy() || reduced.matches || document.hidden || navigator.connection?.saveData)return;
      const current=loadStill(shot);
      if(!current.ready){
        current.task.then(result=>{if(result===current)prime()});
        return;
      }
      const next=shot===1?shot+direction:1;
      decoder(clip(shot,next));
    }
    function suspend(){
      if(!flight)return;
      const job=flight;flight=null;
      job.unmark?.();
      cancelAnimationFrame(job.raf);
      if(job.vfc)job.video.cancelVideoFrameCallback(job.vfc);
      job.video.onerror=job.video.onended=null;
      dispose(job.video);
      job.resolve();
    }
    function settle(i,preload=true){
      suspend();
      shot=i;
      setTarget(i);
      phase('idle');
      presentStill();
      if(preload)prime();
      if(focusAfter){focusAfter=false;open()}
    }
    async function playSegment(){
      if(shot===dest || reduced.matches){settle(dest);return}
      direction=Math.sign(dest-shot);
      const next=shot+direction, origin=stops[shot], count=Math.abs(stops[next]-origin);
      const video=decoder(clip(shot,next));prepared=null;
      const job=flight={video,raf:0,vfc:0,mode:theme};
      job.finished=new Promise(resolve=>{job.resolve=resolve});
      phase('moving');
      loadStill(next);
      const state=transfers.get(video);
      if(state && !state.url){
        job.waiting=true;
        const button=buttons[next], icon=button.querySelector('i');
        const timer=setTimeout(()=>{
          const info=state.info=document.createElement('span');
          info.style.cssText='font-size:.7em;font-variant-numeric:tabular-nums';
          info.textContent=state.ratio;
          button.setAttribute('aria-busy','true');
          icon.replaceWith(info);
        },340);
        job.unmark=()=>{
          clearTimeout(timer);
          button.removeAttribute('aria-busy');
          state.info?.replaceWith(icon);
          job.unmark=null;
        };
        const ok=await state.task;
        if(flight!==job)return;
        job.unmark();
        job.waiting=false;
        if(!ok){settle(dest);return}
      }
      // Fetch the adjacent segment during playback, once this one is in memory.
      // No additional decoder is started on the landing page or in data saver.
      if(next===1 && near && !document.hidden && !navigator.connection?.saveData)
        decoder(clip(1,1+direction));
      const start=stamp(), speed=count===84?[.70,.92,1.10]:[.79,1.01,1.285];
      let painted=-1, recent=start, stalled=start, manual=false;
      function complete(){
        if(flight!==job)return;
        draw(count);
        shot=next;suspend();
        if(shot!==dest)playSegment();
        else settle(shot);
      }
      function draw(n){
        if(flight!==job || n<=painted || n>count || video.readyState<2)return;
        const edge=Math.min(n,count-n);
        const rate=speed[edge<6?0:edge<15?1:2];
        if(!manual && video.playbackRate!==rate)video.playbackRate=rate;
        try{ctx.drawImage(video,0,0,surface.width,surface.height)}catch{return}
        painted=n;stalled=stamp();
        if(surface.hidden){
          surface.hidden=false;
          surface.setAttribute('aria-hidden','false');
          poster.hidden=true;
        }
        frameNo=origin+direction*n;
        if(keyAt(frameNo)!==detail)caption(frameNo);
        section.dataset.frame=String(frameNo);
        section.dataset.camera='tracking';
        section.dataset.studio=job.mode;
      }
      function onFrame(_,meta){
        if(flight!==job || manual)return;
        recent=stamp();
        draw(Math.round(meta.mediaTime*60));
        job.vfc=video.requestVideoFrameCallback(onFrame);
      }
      // Muted inline playback is the normal path. On devices with stricter
      // autoplay policies seek the same video, always keeping a decoded frame.
      function tick(now){
        if(flight!==job)return;
        if(video.ended){complete();return}
        if(video.error || now-stalled>5200){settle(dest);return}
        if(!video.seeking && video.readyState>=2){
          if(manual){
            const n=Math.min(count,Math.floor(video.currentTime*60+.001));
            draw(n);
            if(n===count){complete();return}
            video.currentTime=(n+1.2)/60;
          }else if(!job.vfc || now-recent>100)draw(Math.floor(video.currentTime*60+.001));
        }
        job.raf=requestAnimationFrame(tick);
      }
      video.onended=complete;
      video.onerror=()=>{if(flight===job)settle(dest)};
      video.playbackRate=speed[0];
      if(video.requestVideoFrameCallback)job.vfc=video.requestVideoFrameCallback(onFrame);
      video.play().catch(()=>{if(flight===job)manual=true});
      job.raf=requestAnimationFrame(tick);
    }

    // Move the page only on arrival or departure. The internal path is
    // independent of scrollY, so snapping, resize and language do not scrub it.
    function glide(to,leaving,after){
      const from=scrollY, start=stamp();
      const duration=reduced.matches?0:Math.min(530,185+Math.abs(to-from)*.37);
      wanted=0;spent=true;
      phase(leaving?'exiting':'aligning');
      function tick(now){
        const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
        scrollTo({top:from+(to-from)*t*t*(3-2*t),behavior:'instant'});
        if(t<1){drift=requestAnimationFrame(tick);return}
        tailTime=stamp();
        if(!leaving && Math.abs(delta())>1)scrollBy({top:delta(),behavior:'instant'});
        drift=0;
        phase('idle');
        scroll();prime();
        after?.();
      }
      drift=requestAnimationFrame(tick);
    }
    function move(key,animate=true){
      const i=keys.indexOf(key);
      if(i<0)return;
      if(!animate){if(!busy())settle(i);return}
      if(drift)return;
      if(!aligned()){
        glide(scrollY+delta(),false,()=>move(key));
        return;
      }
      focusAfter=false;
      if(flight?.waiting && Math.sign(i-shot)!==direction)settle(shot,false);
      setTarget(i);
      if(!flight && shot!==dest)playSegment();
    }
    function step(sign){
      if(flight?.waiting && sign!==direction)settle(shot,false);
      if(busy() || anchor || !aligned())return;
      if(shot+sign>=0 && shot+sign<=2){
        move(keys[shot+sign]);return;
      }
      const next=$('#assembly');
      const y=sign>0 ? scrollY+next.getBoundingClientRect().top-parseFloat(getComputedStyle(next).scrollMarginTop)
                     : scrollY+delta()-section.offsetHeight;
      glide(y,true);
    }
    function intent(sign,pan=false){
      fromTouch=pan;
      wanted=sign;
      until=stamp()+650;
    }
    function ignore(){return dialog.open || bar.classList.contains('open') || document.hidden}
    function wheel(e){
      tailLimit=0;
      if(ignore() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
      const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
      const sign=Math.sign(dy), now=stamp();
      if(!sign)return;
      if(now-wheelTime>145 || (wheelSign!==sign && Math.abs(dy)>=5)){
        wheelSum=wheelPeak=0;spent=false;
      }
      wheelSign=sign;wheelTime=now;
      if(!busy() && !aligned()){intent(sign);return}
      if(e.cancelable)e.preventDefault();
      if(busy() && !(flight?.waiting && sign!==direction)){spent=true;return}
      if(spent)return;
      wheelSum+=dy;
      // Delayed two-pixel pulses occasionally resume after momentum appears
      // quiet. A new physical swipe builds amplitude; tiny pulses must add up.
      wheelPeak=Math.max(wheelPeak,Math.abs(dy));
      if(Math.abs(wheelSum)>=(wheelPeak>=4?9:38)){
        spent=true;step(Math.sign(wheelSum));
      }
    }
    function keydown(e){
      tailLimit=0;
      if(ignore() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
      if(e.key===' ' && e.target.closest?.('button,a'))return;
      if(e.key==='Escape' && flight?.waiting){settle(shot,false);return}
      let sign=({ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1,' ':e.shiftKey?-1:1})[e.key];
      if(!busy() && !aligned()){
        if(sign)intent(sign);
        return;
      }
      if(e.key==='ArrowRight'||e.key==='ArrowLeft')sign=e.key==='ArrowRight'?1:-1;
      if(!sign)return;
      e.preventDefault();
      if(!e.repeat)step(sign);
    }
    function begin(e){
      tailLimit=0;touch=null;
      if(ignore() || e.touches.length!==1)return;
      const {clientX:x,clientY:y}=e.touches[0];
      touch={x,y,local:aligned() && section.contains(e.target),used:busy() && !flight?.waiting};
      wanted=0;
    }
    function pan(e){
      if(e.touches.length!==1){touch=null;return}
      if(!touch || ignore())return;
      const dx=e.touches[0].clientX-touch.x, dy=touch.y-e.touches[0].clientY;
      if(Math.abs(dy)<Math.max(5,Math.abs(dx)))return;
      if(!touch.local){
        const d=delta();
        if(touch.capture){
          if(e.cancelable)e.preventDefault();
        }else if(!touch.used && !busy()){
          if(e.cancelable && dy*d>0 && Math.abs(d)<=section.offsetHeight+2){
            e.preventDefault();
            if(Math.abs(dy)>=24){
              touch.capture=touch.used=true;
              glide(scrollY+d,false);
            }
          }else intent(Math.sign(dy),true);
        }
        return;
      }
      if(e.cancelable)e.preventDefault();
      if(!touch.used && Math.abs(dy)>=28){
        touch.used=true;
        step(Math.sign(dy));
      }
    }
    function release(){touch=null}
    function wire(on){
      if(on===wired)return;
      wired=on;
      const op=on?'addEventListener':'removeEventListener';
      window[op]('wheel',wheel,{passive:false});
      window[op]('keydown',keydown);
      window[op]('touchstart',begin,{passive:true});
      window[op]('touchmove',pan,{passive:false});
      window[op]('touchend',release);
      window[op]('touchcancel',release);
      if(!on){touch=null;wanted=0;wheelTime=-Infinity;tailLimit=0}
    }
    function scroll(){
      if(holding || anchor || dialog.open)return;
      const resized=viewWidth!==innerWidth || viewHeight!==innerHeight;
      viewWidth=innerWidth;viewHeight=innerHeight;
      // The amount of text and photography above the stop changes between
      // landscape and portrait. Preserve only an already aligned shot.
      if(resized && !drift && Math.abs(lastOffset)<=2 && !aligned()){
        scrollBy({top:delta(),behavior:'instant'});
      }
      const d=delta(), previous=lastOffset, height=section.offsetHeight;
      lastOffset=d;
      wire(Math.abs(d)<height*2.2);
      const now=stamp();
      // Native momentum can survive a smooth landing when a fling starts
      // outside the camera. Ignore only the remaining samples from that pan.
      // Any new touch, wheel, key or pointer releases this short-lived guard.
      if(!drift && now<tailLimit && now-tailTime<150 && Math.abs(d)<height*.55){
        tailTime=now;
        if(Math.abs(d)>1){scrollBy({top:d,behavior:'instant'});return}
      }
      const locked=Math.abs(d)<=2;
      section.classList.toggle('cameraReady',locked);
      if(drift)return;
      if(locked){wanted=0;return}
      const entering=wanted && stamp()<until && Math.sign(previous)===wanted &&
        (previous-d)*wanted>0 && d*wanted<height-Math.min(65,height*.07);
      if(flight || shot!==(d>0?0:2)){
        focusAfter=false;
        settle(entering?(wanted>0?0:2):d>0?0:2);
      }
      if(entering && !ignore()){
        if(touch)touch.capture=touch.used=true;
        if(fromTouch)tailLimit=stamp()+1600;
        glide(scrollY+d,false);
      }
    }
    let cancelLanding=null, hint=0;
    function anticipate(){
      if(near || busy() || document.hidden)return;
      const i=delta()<-2?2:0, mode=theme;
      const entry=loadStill(i), token=++hint;
      entry.task.then(()=>{
        if(token!==hint || near || busy() || mode!==theme || reduced.matches || navigator.connection?.saveData)return;
        decoder(clip(i,1));
      });
      return entry;
    }
    // Jumping past several photographic sections starts their downloads at
    // once. Keep the current section visible until the requested shot is
    // decoded. All input remains native and can cancel this pending request.
    function navigate(e){
      const entry=anticipate() || (near && !busy() && !aligned()?loadStill(delta()<-2?2:0):null);
      if(!entry || entry.ready || e.defaultPrevented || e.button || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey)return;
      e.preventDefault();
      const pending=new AbortController(),{signal}=pending;
      const notice=setTimeout(()=>bar.setAttribute('aria-busy','true'),180);
      const expiry=setTimeout(arrive,5500);
      cancelLanding=cancel;
      function cancel(){
        cancelLanding=null;hint++;
        pending.abort();
        clearTimeout(expiry);clearTimeout(notice);
        bar.removeAttribute('aria-busy');
      }
      function arrive(){
        if(signal.aborted)return;
        cancel();
        if(location.hash==='#joint')section.scrollIntoView();
        else location.hash='#joint';
      }
      for(const type of ['wheel','pointerdown','touchstart','keydown','hashchange','pagehide']){
        window.addEventListener(type,cancel,{signal,capture:true,passive:true});
      }
      entry.task.then(arrive);
    }
    for(const a of all('a[href="#joint"]')){
      let hover=0;
      a.addEventListener('pointerenter',()=>{hover=setTimeout(()=>{if(!cancelLanding)anticipate()},100)});
      a.addEventListener('pointerleave',()=>clearTimeout(hover));
      a.addEventListener('pointerdown',anticipate,{passive:true});
      a.addEventListener('focus',anticipate);
    }
    document.addEventListener('pointerdown',()=>{tailLimit=0},{capture:true,passive:true});
    document.addEventListener('click',e=>{
      if(cancelLanding)cancelLanding();
      const link=e.target.closest('a[href^="#"]');
      if(!link)return;
      wanted=tailLimit=0;focusAfter=false;
      if(drift){cancelAnimationFrame(drift);drift=0;phase('idle')}
      if(link.hash==='#joint')navigate(e);
    },true);
    function open(){
      if(flight){focusAfter=true;return}
      const key=keys[shot];
      anchor={offset:delta()};
      full.dataset.angle=key;
      large.alt=shots[key][Number(en)];
      showAsset(large,photo(shot));
      dialog.classList.add('jointViewer');
      openViewer(large.alt,false);
      full.scrollTo(0,0);
    }
    dialog.addEventListener('close',()=>{
      if(!anchor)return;
      dialog.classList.remove('jointViewer');
      const y=scrollY+delta()-anchor.offset;
      if(Math.abs(scrollY-y)>.5)scrollTo({top:y,behavior:'instant'});
      anchor=null;
      scroll();
    });
    function preserve(action){
      const before=delta(), pinned=aligned();
      holding=true;
      try{
        action();
        if(pinned && Math.abs(delta()-before)>.5)scrollBy({top:delta()-before,behavior:'instant'});
      }finally{holding=false}
      scroll();
    }
    async function prepare(nextTheme){
      if(!near)return;
      const response=loadStill(dest,nextTheme).task;
      while(flight)await flight.finished;
      await response;
      if(near)await loadStill(shot,nextTheme).task;
    }
    function syncCamera(){
      if(flight && theme!==flight.mode)settle(dest);
      caption(frameNo);
      presentStill();
      prime();
    }
    new IntersectionObserver(([entry])=>{
      near=entry.isIntersecting;
      if(near){scroll();presentStill();prime()}
      else{
        stills.clear();dispose(prepared);prepared=null;
      }
    },{rootMargin:'110% 0px'}).observe(section);
    reduced.addEventListener('change',()=>{
      if(reduced.matches){
        if(flight)settle(dest);
        dispose(prepared);prepared=null;
      }else prime();
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        focusAfter=false;if(flight)settle(dest);
      }else{scroll();presentStill();prime()}
    });
    return {move,syncCamera,scroll,open,preserve,prepare};
  }
  const camera=makeCamera();
  function part(key,animate=true) {camera.move(key,animate)}
  function fitting(i,reveal=false) {
    pin=i;
    all('[data-pin]').forEach((b,n)=>{
      b.setAttribute('aria-pressed',String(n===pin));
      label(b,(n+1)+' · '+fittings[n][Number(en)]);
      all('#assembly .leaders').forEach(group=>group.children[n].classList.toggle('active',n===pin));
    });
    $('#pinName').textContent=fittings[i][Number(en)];
    $('#pinText').textContent=fittings[i][2+Number(en)];
    if(!reveal)return;
    // A click can come from a partially visible plate. Leave a fully visible
    // selection in place, including when translation or theme changes.
    const top=bar.getBoundingClientRect().bottom;
    const edge=Math.min(innerHeight,document.documentElement.clientHeight);
    const below=$('#lockDescription').getBoundingClientRect().bottom-edge;
    const above=$('#lockingTitle').getBoundingClientRect().top<top;
    const offset=$('#assembly').getBoundingClientRect().top-top;
    if(below>1 || (above && below<=offset+1)){
      scrollBy({top:Math.max(offset,below),behavior:reduced.matches?'instant':'smooth'});
    }
  }
  all('[data-view]').forEach(b=>b.onclick=()=>angle(b.dataset.view));
  all('[data-detail]').forEach(b=>b.onclick=()=>part(b.dataset.detail));
  const lockPins=all('[data-pin]');
  lockPins.forEach((button,index)=>{
    button.onclick=()=>fitting(index,true);
    button.onkeydown=event=>{
      if(event.altKey||event.ctrlKey||event.metaKey)return;
      const n=lockPins.length;
      const to={ArrowLeft:(index+n-1)%n,ArrowRight:(index+1)%n,Home:0,End:n-1}[event.key];
      if(to===undefined)return;
      event.preventDefault();
      lockPins[to].focus({preventScroll:true});
      fitting(to,true);
    };
  });
  $('#viewsBar').addEventListener('keydown',event=>{
    const keys=Object.keys(shots).slice(0,5);
    const pos=keys.indexOf(event.target.dataset.view||view);
    const target={ArrowLeft:(pos+4)%5,ArrowRight:(pos+1)%5,Home:0,End:4}[event.key];
    if(target===undefined)return;
    event.preventDefault();
    angle(keys[target]);
    all('[data-view]')[target].focus({preventScroll:true});
  });
  $('.condyles').onclick=()=>part('joint',false);
  // A swipe also moves by one perspective, without intercepting vertical scrolling.
  let start=null;
  $('.artbutton').addEventListener('touchstart',e=>{start=e.touches[0]}, {passive:true});
  $('.artbutton').addEventListener('touchend',e=>{
    if(!start)return;
    const t=e.changedTouches[0], dx=t.clientX-start.clientX;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(t.clientY-start.clientY)*1.4) {
      const keys=Object.keys(shots).slice(0,5);
      if(e.cancelable)e.preventDefault();
      angle(keys[(keys.indexOf(view)+(dx<0?1:4))%5]);
    }
    start=null;
  },{passive:false});
  // One address for each evaluated source frame. F2513..2993 includes easing.
  const first=2180, last=3350, fps=60;
  const displacement=[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.00038,0.00143,0.00315,0.00553,0.00856,0.01224,0.01655,0.02148,0.0271,0.03332,0.04014,0.04756,0.05556,0.06413,0.07327,0.08296,0.09326,0.1041,0.11547,0.12737,0.13978,0.15269,0.1661,0.18,0.19443,0.20933,0.22469,0.24051,0.25677,0.27347,0.2906,0.30815,0.32615,0.34455,0.36335,0.38254,0.4021,0.42203,0.44232,0.46296,0.48398,0.50534,0.52701,0.54901,0.57132,0.59392,0.61682,0.64,0.66348,0.68723,0.71123,0.73549,0.75998,0.78471,0.80965,0.83481,0.8602,0.88579,0.91156,0.93752,0.96364,0.98993,1.01637,1.04296,1.0697,1.09657,1.12356,1.15066,1.17786,1.20516,1.23254,1.26,1.28753,1.31513,1.34277,1.37047,1.39819,1.42594,1.45371,1.48148,1.50926,1.53702,1.56477,1.5925,1.62019,1.64783,1.67543,1.70296,1.73042,1.7578,1.7851,1.8123,1.83941,1.86639,1.89326,1.92,1.94659,1.97303,1.99932,2.02545,2.0514,2.07718,2.10276,2.12815,2.15331,2.17826,2.20298,2.22748,2.25173,2.27573,2.29948,2.32296,2.34614,2.36904,2.39164,2.41395,2.43595,2.45763,2.47898,2.5,2.52083,2.54167,2.5625,2.58333,2.60417,2.625,2.64583,2.66667,2.6875,2.70833,2.72916,2.75,2.77084,2.79167,2.8125,2.83333,2.85417,2.875,2.89583,2.91667,2.9375,2.95833,2.97917,3.0,3.02083,3.04167,3.0625,3.08333,3.10417,3.125,3.14583,3.16667,3.1875,3.20833,3.22916,3.25,3.27084,3.29167,3.3125,3.33333,3.35417,3.375,3.39583,3.41667,3.4375,3.45833,3.47917,3.5,3.52083,3.54167,3.5625,3.58333,3.60417,3.625,3.64583,3.66667,3.6875,3.70833,3.72916,3.75,3.77084,3.79167,3.8125,3.83333,3.85417,3.875,3.89583,3.91667,3.9375,3.95833,3.97917,4.0,4.02083,4.04167,4.0625,4.08333,4.10417,4.125,4.14583,4.16667,4.1875,4.20833,4.22916,4.25,4.27084,4.29167,4.3125,4.33333,4.35417,4.375,4.39583,4.41667,4.4375,4.45833,4.47917,4.5,4.52083,4.54167,4.5625,4.58333,4.60417,4.625,4.64583,4.66667,4.6875,4.70833,4.72917,4.75,4.77084,4.79167,4.8125,4.83333,4.85417,4.875,4.89583,4.91667,4.9375,4.95834,4.97917,5.0,5.02083,5.04167,5.0625,5.08333,5.10417,5.125,5.14583,5.16667,5.1875,5.20833,5.22917,5.25,5.27083,5.29167,5.3125,5.33333,5.35417,5.375,5.39583,5.41667,5.4375,5.45833,5.47917,5.5,5.52083,5.54167,5.5625,5.58333,5.60417,5.625,5.64583,5.66667,5.6875,5.70833,5.72916,5.75,5.77083,5.79167,5.8125,5.83333,5.85417,5.875,5.89583,5.91667,5.9375,5.95833,5.97917,6.0,6.02083,6.04167,6.0625,6.08333,6.10417,6.125,6.14583,6.16667,6.1875,6.20833,6.22916,6.25,6.27084,6.29167,6.3125,6.33333,6.35417,6.375,6.39583,6.41667,6.4375,6.45833,6.47917,6.5,6.52083,6.54167,6.5625,6.58333,6.60417,6.625,6.64583,6.66667,6.6875,6.70833,6.72916,6.75,6.77084,6.79167,6.8125,6.83333,6.85417,6.875,6.89583,6.91667,6.9375,6.95833,6.97917,7.0,7.02083,7.04167,7.0625,7.08333,7.10417,7.125,7.14583,7.16667,7.1875,7.20833,7.22917,7.25,7.27083,7.29167,7.3125,7.33333,7.35417,7.375,7.39583,7.41667,7.4375,7.45833,7.47917,7.5,7.52102,7.54237,7.56405,7.58605,7.60836,7.63096,7.65386,7.67704,7.70052,7.72427,7.74827,7.77252,7.79702,7.82174,7.84669,7.87185,7.89724,7.92282,7.9486,7.97455,8.00068,8.02697,8.05341,8.08,8.10674,8.13361,8.16059,8.1877,8.2149,8.2422,8.26958,8.29704,8.32457,8.35217,8.37981,8.4075,8.43523,8.46298,8.49074,8.51852,8.54629,8.57406,8.60181,8.62953,8.65722,8.68487,8.71246,8.74,8.76746,8.79484,8.82214,8.84934,8.87644,8.90343,8.9303,8.95704,8.98363,9.01007,9.03635,9.06248,9.08844,9.11421,9.1398,9.16519,9.19035,9.21529,9.24002,9.26451,9.28877,9.31277,9.33652,9.36,9.38318,9.40608,9.42868,9.45099,9.47298,9.49466,9.51602,9.53704,9.55768,9.57797,9.5979,9.61746,9.63665,9.65545,9.67385,9.69185,9.7094,9.72653,9.74323,9.75949,9.77531,9.79067,9.80557,9.82,9.8339,9.84731,9.86023,9.87263,9.88453,9.8959,9.90674,9.91704,9.92673,9.93587,9.94444,9.95244,9.95986,9.96668,9.9729,9.97852,9.98345,9.98776,9.99144,9.99447,9.99685,9.99857,9.99962,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0,10.0];
  // Each knot contains the 032 source frame reached at that scroll fraction.
  // Between knots we retime real frames; the model's eased travel comes from
  // the evaluated transform of the femoral stem, never a linear mm tween.
  const pathKnots=[[0,2180],[.10,2477],[.20,2513],[.35,2633],[.50,2753],
                   [.65,2873],[.80,2993],[.95,3337],[1,3350]];
  function remap(x,axis){
    const i=pathKnots.findIndex(k=>k[axis]>=x);
    if(i<0)return pathKnots.at(-1)[1-axis];
    if(i===0)return pathKnots[0][1-axis];
    const a=pathKnots[i-1],b=pathKnots[i];
    const t=(x-a[axis])/(b[axis]-a[axis]);
    return a[1-axis]+(b[1-axis]-a[1-axis])*t;
  }
  const marks=[
    [2180,'锁定','Lock'],[2360,'退钉','Out'],[2513,'透视','Inside'],
    [2633,'一圈','1 turn'],[2753,'两圈','2 turns'],[2873,'三圈','3 turns'],
    [2993,'四圈','4 turns'],[3350,'复锁','Relock']
  ];
  const steps=[
    [2193,'初始锁定','Initial lock'],
    [2269,'内层螺钉旋出','Inner screws out'],
    [2361,'膨胀螺钉旋出','M8 screws out'],
    [2477,'骑缝螺钉旋出','Locking screw out'],
    [2513,'套筒透视','Inside the sleeve'],
    [2632,'调整垫旋转','Collar rotation'],
    [2633,'已转一圈','One turn complete'],
    [2752,'调整垫旋转','Collar rotation'],
    [2753,'已转两圈','Two turns complete'],
    [2872,'调整垫旋转','Collar rotation'],
    [2873,'已转三圈','Three turns complete'],
    [2992,'调整垫旋转','Collar rotation'],
    [3017,'已转四圈','Four turns complete'],
    [3133,'骑缝螺钉回装','Locking screw in'],
    [3225,'膨胀螺钉回装','M8 screws in'],
    [3301,'内层螺钉回装','Inner screws in'],
    [3336,'套筒恢复显示','Sleeve restored'],
    [3350,'重新锁定','Relocked']
  ];
  const screen=$('#stepImage'), space=$('.mechanism'), ctx=screen.getContext('2d');
  const counter=$('#mm'), phase=$('#stepName'), playIcon=playback.querySelector('use');
  const turns=$('#turns'), turnUnit=$('#turnUnit');
  const dimension=$('#stemTravel'), shaftLine=$('#travelLine'), shoulder=$('#shoulderLine');
  // Measured on the lower edge of the stem shoulder in the 1920 x 1080
  // locked-off shot. At F2513,2633,2753,2873,2993 the offsets are
  // (0,0), (38,-3), (76,-6), (114,-10), (152,-13) pixels, within 1 px.
  const projectedTravel=Math.hypot(152,13);
  function registerDimension(){
    const box=screen.getBoundingClientRect(), local=space.getBoundingClientRect();
    Object.assign(dimension.style,{
      left:(box.left-local.left-space.clientLeft)+'px',
      top:(box.top-local.top-space.clientTop)+'px',
      width:box.width+'px',height:box.height+'px'
    });
  }
  const sizeWatch=new ResizeObserver(registerDimension);
  sizeWatch.observe(screen);sizeWatch.observe(space);
  addEventListener('resize',registerDimension);
  function showDimension(f,travel){
    const reveal=f>=2513 && f<=3017;
    dimension.setAttribute('visibility',reveal?'visible':'hidden');
    if(!reveal)return;
    const distance=projectedTravel*travel/10;
    const head=Math.min(distance*.45,14);
    shoulder.setAttribute('visibility',distance>2?'visible':'hidden');
    shoulder.setAttribute('transform','translate('+distance+' 0)');
    shaftLine.setAttribute('d',distance>2?
      'M0 99H'+distance+'l-'+head+' -'+head*.55+'m0 '+head*1.1+'l'+head+' -'+head*.55:'');
  }
  const playText=playback.querySelector('span');
  const position=f=>(f-first)/(last-first);
  const clamp=f=>Math.max(first,Math.min(last,Math.round(f)));
  const ticks=marks.map(([f],index)=>{
    const button=document.createElement('button');
    button.append(document.createElement('span'));
    button.dataset.frame=String(f);
    if(index>=3 && index<=6)button.dataset.turn=String(index-2);
    button.style.left=100*position(f)+'%';
    button.onclick=()=>direct(f);
    $('#ticks').append(button);
    return button;
  });
  let shown=first, goal=first, playing=false;
  let reflowing=false, scrollOrigin=null, lastY=null, lastLabel='', active=-1;
  function playLabel(){
    playback.setAttribute('aria-pressed',String(playing));
    playIcon.setAttribute('href',playing?'#pause':'#play');
    playText.textContent=playing?tr('暂停','Pause'):shown===last?tr('重新播放','Replay'):tr('播放演示','Play');
  }
  function showFrameText(f) {
    const travel=displacement[f-first];
    // The 032 controller couples one rotation to 2.5 mm. Read its evaluated
    // displacement, including easing, only when its frame has been painted.
    const mm=travel.toFixed(2), revolutions=(travel/2.5).toFixed(2);
    counter.textContent=mm;
    turns.textContent=revolutions;
    turnUnit.textContent=tr('圈',revolutions==='1.00'?'turn':'turns');
    showDimension(f,travel);
    const text=steps.find(p=>f<=p[0])[1+Number(en)];
    if(lastLabel!==text){
      lastLabel=text;
      phase.textContent=text;
      label(screen,text);
    }
    slider.setAttribute('aria-valuetext',text+' · '+revolutions+' '+turnUnit.textContent+' · '+mm+' mm');
    const n=f<=2193?0:f<=2477?1:f<=2513?2:f>=3018?7:f>=2993?6:marks.findIndex(([k])=>k===f);
    if(active!==n){
      ticks.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
      active=n;
    }
  }
  function indicator(f){
    const p=position(f);
    if(+slider.value!==f)slider.value=f;
    slider.style.setProperty('--played','calc('+p*100+'% + '+(1-2*p)*9+'px)');
  }
  // Both studios use the identical 1171-position timeline, prepackaged locally.
  let decoder=null, clipURL='', pending=null, inView=false, stageRequest=null;
  // Pick a single resolution for both studios. The timebase, frame count
  // and camera are identical. Never download both versions speculatively.
  let stageTier;
  function stageSource(mode){
    if(!stageTier){
      const net=navigator.connection;
      const constrained=net?.saveData || ['slow-2g','2g','3g'].includes(net?.effectiveType) ||
        (net?.downlink>0 && net.downlink<2.5);
      const samples=performance.getEntriesByType('resource').filter(entry=>{
        return entry.transferSize>90000 && entry.duration>0 && entry.name.startsWith(location.origin+'/');
      }).slice(-12);
      const slow=samples.filter(entry=>entry.duration>2500 && entry.transferSize/entry.duration<125);
      stageTier=constrained || slow.length>=2 || slow.some(entry=>entry.duration>6000) ? 'compact':'full';
      if(stageTier==='compact')chunks.pace();
      space.dataset.resolution=stageTier==='compact'?'720p':'1080p';
    }
    return 'media/'+mode+'-stage'+(stageTier==='compact'?'-compact':'')+'.mp4';
  }
  let generation=0, animation=0, timer=0, frameCallback=0, target=null, stepping=false;
  let prevStamp=0, fallbackStart=0, fallbackFrame=0;
  // A background WebKit tab can emit loadeddata before a video surface is
  // readable. Keep the product visible until a real, opaque frame is painted.
  let repaint=0, paintTries=0, startup=0, clockID=0;
  function restoreSurface(){
    clearTimeout(repaint);
    if(!decoder || target!==null || decoder.seeking || !inView || document.hidden)return;
    if(!playing || !screen.dataset.frame)drive();
  }
  document.addEventListener('visibilitychange',restoreSurface);
  window.addEventListener('pageshow',restoreSurface);
  function awaitingSurface(){
    try {return ctx.getImageData(2,2,1,1).data[3]===0}
    catch(error){if(error.name==='SecurityError')return false;throw error}

  }
  function renderDecoded(f) {
    if(!decoder || decoder.readyState<2 || document.hidden)return;
    ctx.drawImage(decoder,0,0,screen.width,screen.height);
    if(!screen.dataset.frame && awaitingSurface()){
      clearTimeout(repaint);
      if(!document.hidden){
        if(++paintTries>24){clipFailure(generation);return}
        repaint=setTimeout(()=>{
          if(!decoder || document.hidden || target!==null || screen.dataset.frame)return;
          if(!playing && paintTries%4===0){
            target=goal;
            decoder.currentTime=(goal-first+(paintTries%8 ? .4 : .15))/fps;
          }else restoreSurface();
        },80);
      }
      return;
    }
    paintTries=0;clearTimeout(repaint);clearTimeout(startup);
    space.removeAttribute('aria-busy');
    screen.dataset.frame=String(f);
    screen.dataset.studio=theme;
    $('#firstFrame').hidden=true;
    shown=f;
    if(playing && !stepping)goal=f;
    showFrameText(f);
    indicator(f);
    if(!playing)playLabel();
  }
  function stopClock(){
    ++clockID;
    cancelAnimationFrame(animation);
    clearTimeout(timer);
    if(decoder && frameCallback && decoder.cancelVideoFrameCallback)decoder.cancelVideoFrameCallback(frameCallback);
    animation=timer=frameCallback=0;
  }
  function pause(){
    if(playing){
      playing=false;
      stopClock();
      decoder?.pause();
      goal=shown;
      indicator(shown);
      if(target!==null)drive();
    }
    stepping=false;
    playLabel();
  }
  function cancelClip(){
    stageRequest?.abort();stageRequest=null;
    if(clipURL.startsWith('blob:'))URL.revokeObjectURL(clipURL);
    ++generation;clearTimeout(repaint);clearTimeout(startup);paintTries=0;
    pending=null;
    stopClock();
    if(decoder){
      decoder.oncanplay=decoder.onloadeddata=decoder.onseeked=decoder.onended=decoder.onerror=null;
      decoder.pause();decoder.removeAttribute('src');decoder.load();decoder=null;
    }
    clipURL='';target=null;stepping=false;
  }
  function switchStudio(standby){
    if(!decoder && !pending){standby?.release();return}
    cancelClip();
    // Hold the last decoded frame until the matching pose in the other
    // studio can replace it in one paint. Never expose an empty canvas.
    screen.removeAttribute('data-frame');
    if(inView || playing)loadClip(false,standby);
    else{
      standby?.release();
      space.removeAttribute('aria-busy');
      screen.getContext('2d').clearRect(0,0,screen.width,screen.height);
      $('#firstFrame').hidden=false;
    }
  }
  function clipFailure(id) {
    if(id!==generation)return;
    pause();cancelClip();space.removeAttribute('aria-busy');
    phase.textContent=tr('载入失败，点击播放重试','Tap play to retry');
    lastLabel='';
  }
  function loadClip(recovered=false,standby=null){
    if(decoder || pending)return;
    const id=++generation;
    space.setAttribute('aria-busy','true');
    const studio=theme;
    const path=stageSource(studio);
    const request=stageRequest=new AbortController();
    pending=Promise.resolve().then(async()=>{
        delete space.dataset.buffer;
        const progress=value=>{
          if(id===generation)space.dataset.buffer=value+'%';
        };
        const blob=standby?.mode!==studio&&chunks.split(path)?await chunks.load(path,request.signal,1,progress):null;
        if(id!==generation)return;
        stageRequest=null;
        pending=null;
        const video=decoder=standby?.mode===studio?standby.clip:document.createElement('video');
        video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='auto';
        const prime=()=>{
          if(video===decoder && !document.hidden && !screen.dataset.frame && !video.seeking)drive();
        };
        video.onloadeddata=video.oncanplay=prime;
        // A detached WebKit video sometimes misses its first ready event.
        // Unlock a completed seek, or reopen the cached clip once if needed.
        let checks=0;
        function ensureFirstFrame(){
          if(video!==decoder || screen.dataset.frame)return;
          if(!document.hidden && inView){
            if(!video.seeking && video.readyState>=2){
              target=null;
              prime();
              if(video!==decoder || screen.dataset.frame)return;
            }
            if(++checks>=(location.protocol==='file:'?6:48)){
              if(recovered){clipFailure(id);return}
              cancelClip();loadClip(true);return;
            }
          }
          startup=setTimeout(ensureFirstFrame,500);
        }
        startup=setTimeout(ensureFirstFrame,500);
        video.onerror=()=>clipFailure(id);
        video.onseeked=()=>{
          if(video!==decoder || target===null)return;
          const f=target;target=null;
          if(f===goal || (f-shown)*(goal-f)>0)renderDecoded(f);
          if(f!==goal)drive();
          else if(playing){
            if(f===last)endRun();
            else if(!stepping)startRun();
          }
        };
        video.onended=()=>{if(playing && video===decoder && video.ended && target===null)endRun()};
        clipURL=standby?.url || (blob?URL.createObjectURL(blob):assetURL(path));
        if(video===standby?.clip){
          drive();
        }else{
          video.src=clipURL;
          video.load();
        }
      }).catch(()=>clipFailure(id));
  }
  function endRun(){
    stopClock();playing=false;stepping=false;goal=last;
    decoder?.pause();
    renderDecoded(last);
    indicator(last);playLabel();rememberScroll();
  }
  function drive() {
    if(!decoder){loadClip();return}
    if(target!==null || decoder.readyState<1 || document.hidden)return;
    const at=clamp(first+Math.floor(decoder.currentTime*fps+.0001));
    if(at===goal && decoder.readyState>=2 && !decoder.seeking){
      renderDecoded(goal);
      if(playing && !stepping)startRun();
      return;
    }
    target=goal;
    decoder.currentTime=(target-first+.25)/fps;
  }
  function seek(f){
    goal=clamp(f);
    drive();
  }
  // Sync to decoded media time, including dropped presentation frames.
  function startRun(){
    if(!decoder || !playing || target!==null || stepping)return;
    const v=decoder;
    if(!v.paused && (frameCallback || animation))return;
    stopClock();prevStamp=-1;
    const epoch=clockID;
    let presentedAt=performance.now();
    const run=()=>{
      if(epoch!==clockID || !playing || v!==decoder || stepping)return;
      const t=v.currentTime;
      if((!v.requestVideoFrameCallback || performance.now()-presentedAt>100) && t!==prevStamp && v.readyState>=2 && !v.seeking){
        const f=clamp(first+Math.floor(t*fps+.0001));
        if(f>=shown && f!==shown)renderDecoded(f);
        prevStamp=t;
        if(f===last){endRun();return}
      }
      animation=requestAnimationFrame(run);
    };
    const present=(now,meta)=>{
      if(epoch!==clockID || v!==decoder || !playing || stepping)return;
      // Discard an old presentation that arrives just after a replay seek.
      if(v.seeking || Math.abs(v.currentTime-meta.mediaTime)>.25){
        frameCallback=v.requestVideoFrameCallback(present);return;
      }
      presentedAt=performance.now();
      const f=clamp(first+Math.round(meta.mediaTime*fps));
      if(f>shown && f<last)renderDecoded(f);
      if(f===last && v.currentTime*fps>=last-first-.5){endRun();return}
      frameCallback=v.requestVideoFrameCallback(present);
    };
    function stepRun(){
      if(epoch!==clockID || !playing || v!==decoder || !stepping)return;
      const f=clamp(fallbackFrame+(performance.now()-fallbackStart)*fps/1000);
      if(f!==goal && target===null)seek(f);
      if(playing && shown===last){endRun();return}
      if(playing)animation=requestAnimationFrame(stepRun);
    }
    function manualClock(){
      if(epoch!==clockID || !playing || v!==decoder || stepping)return;
      stopClock();v.pause();stepping=true;
      fallbackStart=performance.now();fallbackFrame=shown;
      stepRun();
    }
    const initial=v.currentTime;
    v.play().catch(manualClock);
    if(v.requestVideoFrameCallback)frameCallback=v.requestVideoFrameCallback(present);
    animation=requestAnimationFrame(run);
    timer=setTimeout(()=>{if(v===decoder && v.currentTime===initial)manualClock()},450);
  }

  function rememberScroll(){
    const r=track.getBoundingClientRect(), length=r.height-frame.offsetHeight;
    scrollOrigin=length>0 ? {p:Math.min(1,Math.max(0,-r.top/length)),progress:remap(goal,1)} : null;
    lastY=scrollY;
  }
  function direct(f){
    if(playing)pause();
    seek(f);
    rememberScroll();
  }
  // Use the actual 18 CSS px thumb geometry. The release radius is wider
  // than the moving detent, always less than one third of the turn spacing.
  // A keyboard step or a programmatic seek can still address every frame.
  const turnFrames=marks.slice(3,7).map(([f])=>f);
  function detent(raw,released,touch){
    const pixels=Math.max(1,slider.clientWidth-18)/(last-first);
    const radius=Math.min(36*pixels,released?(touch?11:8):(touch?4:2.5));
    return turnFrames.find(f=>Math.abs(raw-f)*pixels<=radius)??raw;
  }
  let railDrag=null;
  slider.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(playing)pause();
    railDrag={id:e.pointerId,touch:e.pointerType==='touch',raw:+slider.value};
  });
  slider.oninput=()=>{
    if(!railDrag){direct(+slider.value);return}
    railDrag.raw=+slider.value;
    direct(detent(railDrag.raw,false,railDrag.touch));
  };
  function releaseRail(e){
    if(e.pointerId!==railDrag?.id)return;
    const {raw,touch}=railDrag;
    railDrag=null;
    direct(detent(raw,true,touch));
  }
  addEventListener('pointerup',releaseRail);
  addEventListener('pointercancel',releaseRail);
  addEventListener('blur',()=>{railDrag=null});
  // Arrow keys can be repeated faster than WebKit presents a seek.
  slider.addEventListener('keydown',e=>{
    if(e.key==='Home'||e.key==='End'){
      e.preventDefault();direct(e.key==='Home'?first:last);return;
    }
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault();if(!e.repeat)playback.click();return;
    }
    const step={ArrowRight:1,ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,PageUp:30,PageDown:-30}[e.key];
    if(step===undefined)return;
    e.preventDefault();direct(goal+step);
  });
  playback.onclick=()=>{
    if(playing){pause();rememberScroll();return}
    playing=true;playLabel();seek(goal===last?first:goal);rememberScroll();
  };
  let drag=null;
  space.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,f:shown,id:e.pointerId,started:false};
    space.setPointerCapture(e.pointerId);
  });
  space.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!drag.started && (Math.abs(dx)<4 || Math.abs(dx)<Math.abs(e.clientY-drag.y)))return;
    drag.started=true;
    drag.raw=clamp(drag.f+dx*(last-first)/slider.clientWidth);
    direct(detent(drag.raw,false,e.pointerType==='touch'));
  });
  space.addEventListener('pointerup',e=>{
    if(drag?.started && drag.id===e.pointerId)direct(detent(drag.raw,true,e.pointerType==='touch'));
  });
  space.addEventListener('lostpointercapture',()=>{drag=null});
  space.addEventListener('wheel',e=>{
    if(e.ctrlKey || Math.abs(e.deltaX)<=2*Math.abs(e.deltaY))return;
    e.preventDefault();
    direct(goal+e.deltaX*(e.deltaMode?14:1)*(last-first)/slider.clientWidth);
  },{passive:false});
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView){loadClip();restoreSurface()}else{pause();if(stageRequest)cancelClip()}
  },{rootMargin:'120px 0px'}).observe(track);
  // Native vertical scroll stays in charge, including inertial trackpad
  // events. A manual adjustment rebases the two remaining stretches around
  // the chosen pose. Mapping in scroll coordinates preserves the four turns.
  function scrollMotion(y){
    if(reflowing)return;
    const initial=lastY===null;
    const previous=lastY;
    if(dialog.open || !initial && y===lastY)return;
    lastY=y;
    const r=track.getBoundingClientRect(), length=r.height-frame.offsetHeight;
    if(reduced.matches || length<1)return;
    if(r.bottom<=0 || r.top>=innerHeight){
      if(playing)pause();
      scrollOrigin=null;
      return;
    }
    const unit=x=>Math.min(1,Math.max(0,x));
    const p=unit(-r.top/length);
    if(playing){
      pause();
      scrollOrigin={p:unit(p-(y-previous)/length),progress:remap(shown,1)};
    }
    let cursor=p;
    if(scrollOrigin){
      const a=scrollOrigin;
      if(p===a.p)return;
      cursor=p<a.p ? a.progress*p/a.p : a.progress+(1-a.progress)*(p-a.p)/(1-a.p);
      if(p===0 || p===1)scrollOrigin=null;
    }
    // Snap within one physical scroll pixel of a true quarter-turn station.
    if(!scrollOrigin){
      const stop=pathKnots.find(([k])=>Math.abs(k-cursor)*length<=1.05);
      if(stop)cursor=stop[0];
    }
    const f=clamp(remap(cursor,0));
    if(f!==goal)seek(f);
  }
  // Changing language can reflow every section before the sticky frame.
  // Keep the same pose and viewport position without rebasing wheel input.
  function holdMotion(action){
    const before=track.getBoundingClientRect();
    const visible=before.top<=1 && before.bottom>=frame.offsetHeight-1;
    const anchor=sections.filter(el=>el.getBoundingClientRect().top<=bar.offsetHeight+2).at(-1);
    const top=anchor?.getBoundingClientRect().top;
    // refresh() synchronously updates section navigation. A height change
    // upstream can also trigger native anchoring before this call returns.
    // Neither is a movement along the mechanical timeline.
    reflowing=true;
    try{camera.preserve(action)}finally{reflowing=false}
    if(!visible&&anchor&&anchor.id!=='joint'&&!dialog.open&&scrollY>0){
      const dy=anchor.getBoundingClientRect().top-top;
      if(Math.abs(dy)>.5)scrollBy({top:dy,behavior:'instant'});
    }
    if(!visible || reduced.matches)return;
    const delta=track.getBoundingClientRect().top-before.top;
    if(Math.abs(delta)>.5)scrollBy({top:delta,behavior:'instant'});
    if(scrollOrigin)rememberScroll();
    else lastY=scrollY;
  }

  function sync() {
    const y=scrollY, edge=bar.offsetHeight+Math.min(innerHeight*.16,125);
    bar.classList.toggle('solid',y>24);
    const active=sections.filter(el=>el.getBoundingClientRect().top<=edge).pop() || sections[0];
    nav.forEach(a=>{
      if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    $('#progress').style.transform='scaleX('+ Math.max(0,Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))) +')';
    camera.scroll();
    scrollMotion(y);
  }
  function requestSync(){sync()}
  addEventListener('scroll',requestSync,{passive:true});
  addEventListener('resize',requestSync);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  // Film and full-resolution viewing share a focus-trapped native dialog.

  const studyTabs=$('#studyTabs');
  // The catalogue order is also the keyboard, swipe and thumbnail order.
  const studies={
    crystal:['整机局部透视，仅延长机构的套筒透明，可见内部螺纹。','The complete assembly with just the sleeve shown transparent to reveal the threads.','套筒透视','Inside the sleeve'],
    complete:['锁定状态下的完整假体。','The complete prosthesis in the locked position.','完整装配','Full assembly'],
    mirror:['抛光股骨双髁与聚乙烯衬垫的曲面。','Polished femoral condyles beside the polyethylene insert.','双髁镜面抛光','Polished condyles'],
    stem:['锁定螺钉、滚花调整垫与髓针长槽。','Locking screws, knurled collar and the longitudinal flutes of the femoral stem.','延长机构与股骨髓针','Extension and stem'],
    hero:['从斜向观察完整假体，股骨髓针、关节和胫骨柄均在画面内。','The complete prosthesis from the femoral stem to the tibial stem.','假体全貌','Full assembly'],
    front:['整机正视图。','Anterior view of the complete prosthesis.','正视图','Front view'],
    back:['整机背视图。','Posterior view of the complete prosthesis.','背视图','Rear view'],
    side:['整机侧视图。','Side view of the complete prosthesis.','侧视图','Side view'],
    iso:['整机等轴测视图。','Isometric view of the complete prosthesis.','等轴测视图','Isometric view'],
    oblique:['整机斜向视图。','Oblique view of the complete prosthesis.','斜向视图','Oblique view'],
    joint:['镜面股骨双髁的曲面。','Curved surfaces of the polished femoral condyles.','股骨双髁','Femoral condyles'],
    insert:['股骨髁与胫骨平台托之间的聚乙烯衬垫。','Polyethylene insert between the femoral condyles and the tibial tray.','聚乙烯衬垫','Tibial insert'],
    tray:['胫骨平台托底面及防旋结构。','The underside of the tibial tray and its anti-rotation features.','胫骨平台托','Tibial tray'],
    collar:['调整垫外缘的滚花。','Knurling on the outer surface of the adjustment collar.','滚花调整垫','Knurled collar'],
    root:['股骨髓针根部的环形表面。','Annular surface at the base of the femoral stem.','股骨髓针根部','Stem base'],
    exploded:['锁定螺钉、套筒与调整垫的局部分解视图。','Exploded view of the locking screws, sleeve and adjustment collar.','锁定结构分解','Exploded view'],
    locked:['延长演示开始时的锁定位置。','The locked position at the beginning of the demonstration.','初始锁定','Initial lock'],
    inside:['透过套筒观察延长机构的内部螺纹。','Close-up of the threads inside the extension sleeve.','内部螺纹','Thread close-up'],
    extended:['股骨髓针轴向移动 10 mm 后的透明套筒与内部螺纹。','The transparent sleeve reveals the internal threads after 10 mm of axial travel.','解锁演示 · 延长 10 mm','Unlocked · 10 mm travel'],
    relock:['本段演示中，股骨髓针轴向移动 10 mm 后重新锁定。','The stem locked again after 10 mm of axial travel in this demonstration.','延长后复锁','Relocked']
  };
  const vertical=matchMedia('(max-aspect-ratio:4/5) and (orientation:portrait)');
  const complete=new Set(['front','back','side','iso','oblique','crystal','complete']);
  const fullSource=(key,mode=theme)=>mode+'/'+(vertical.matches && complete.has(key)?'portrait/':'')+key+'.webp';
  vertical.addEventListener('change',()=>{
    if(!dialog.open || full.hidden)return;
    if(!studyTabs.hidden)showStudy(intent.key,false,intent.grain);
    else if(complete.has(full.dataset.angle))showAsset(large,fullSource(full.dataset.angle));
  });
  const studyKeys=Object.keys(studies);
  const studyButtons=studyKeys.map(key=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.study=key;
    button.tabIndex=-1;
    const thumbnail=new Image();
    thumbnail.loading='lazy';
    thumbnail.decoding='async';
    thumbnail.alt='';

    button.append(thumbnail);
    button.onclick=()=>showStudy(key);
    return button;
  });
  studyTabs.replaceChildren(...studyButtons);
  let trigger;
  // A pointer click in Safari does not necessarily focus its button.
  document.addEventListener('click',e=>{
    if(dialog.open)return;
    const control=e.target.closest('[data-film],[data-photo],[data-full],#studiesOpen,#allPhotos');
    if(control)trigger=control;
  },true);
  function openViewer(title,film,study=false) {
    $('#studyTools').hidden=!study;
    if(!trigger)trigger=document.activeElement;
    if(study){
      delete full.dataset.angle;
      $('#studyCount').textContent=$('#studyCaption').textContent='';
      surface.hidden=true;
      studyButtons.forEach(b=>{b.setAttribute('aria-pressed','false');b.tabIndex=-1});
    }
    pause();menu(false);
    studyTabs.hidden=!study;
    $('#studyControls').hidden=!study;
    dialog.classList.toggle('studies',study);
    $('#modalName').textContent=title;
    movie.hidden=!film;full.hidden=film;
    full.classList.remove('big');
    fitPhoto.hidden=film;
    initialCrop=true;
    dialog.showModal();
    if(!film)requestAnimationFrame(layoutPhoto);
    $('#closeViewer').focus({preventScroll:true});
  }
  function centerStudy() {
    if(!dialog.open || studyTabs.hidden) return;
    const current=studyButtons[studyKeys.indexOf(full.dataset.angle)];
    if(!current) return;
    const r=current.getBoundingClientRect(), rail=studyTabs.getBoundingClientRect();
    studyTabs.scrollLeft+=r.left-rail.left+(r.width-rail.width)/2;
  }
  new ResizeObserver(centerStudy).observe(studyTabs);
  // 21 is a companion to plate 12. Keep the twenty gallery positions stable.
  const surface=$('#surfaceDetail');
  // Keep the displayed record stable while a separate navigation cursor
  // moves. A late decode can populate the cache, never the current caption.
  let intent=null,visibleStudy=null,selection=0,adjacentTimer,studyPending=false;
  const plates=new Map();
  const platePath=(aim,mode=theme)=>fullSource(aim.grain?'grain':aim.key,mode);
  const status=$('#plateStatus');
  function clearPhotos(keep=new Set()){
    for(const [path,entry] of plates){
      if(keep.has(path))continue;
      plates.delete(path);
      entry.stop.abort();
      if(entry.blob)URL.revokeObjectURL(entry.blob);
    }
  }
  // A direct studio or portrait file may transiently fail independently
  // of its paired image. Do not commit either half before both decode.
  async function decodePlate(image,signal){
    const url=image.src;
    for(let n=0;;n++){
      try{await image.decode();return}
      catch(error){
        if(n===2||signal.aborted||url.startsWith('blob:'))throw error;
        await new Promise(done=>setTimeout(done,n?950:280));
        if(signal.aborted)throw new DOMException('Cancelled','AbortError');
        image.src=url+'&retry='+(n+1);
      }
    }
  }
  function loadPlate(aim,mode=theme,priority=0){
    const path=platePath(aim,mode);
    if(plates.has(path))return plates.get(path).ready;
    const stop=new AbortController(),entry={stop,path};
    plates.set(path,entry);
    entry.ready=(async()=>{
      const img=new Image(),sky=new Image();
      img.fetchPriority=priority?'low':'high';
      img.decoding='sync';
      img.dataset.asset=path;
      sky.src=assetURL(mode+'/studio/'+path.split('/').pop());
      const source=await photoSource(path,stop.signal,priority);
      if(stop.signal.aborted)throw new DOMException('Cancelled','AbortError');
      if(source instanceof Blob){
        img.dataset.packed=path;
        entry.blob=URL.createObjectURL(source);
      }
      img.src=entry.blob||source;
      await Promise.all([decodePlate(img,stop.signal),decodePlate(sky,stop.signal)]);
      if(stop.signal.aborted)throw new DOMException('Cancelled','AbortError');
      return {path,img,sky};
    })().catch(error=>{
      if(plates.get(path)===entry)plates.delete(path);
      if(entry.blob)URL.revokeObjectURL(entry.blob);
      throw error;
    });
    return entry.ready;
  }
  function adjacent(aim){
    const i=studyKeys.indexOf(aim.key),n=studyKeys.length;
    return [-1,1].map(d=>({key:studyKeys[(i+d+n)%n],grain:false}));
  }
  function describeStudy({key,grain},focus){
    const index=studyKeys.indexOf(key);
    surface.hidden=key!=='tray';
    surface.setAttribute('aria-pressed',String(grain));
    surface.textContent=grain?tr('返回全图','Full view'):tr('喷砂微距','Surface detail');
    const title=tr('平台托底面 · 细喷砂','Tray · bead-blasted surface');
    large.alt=grain?title:studies[key][Number(en)];
    $('#studyCaption').textContent=grain?title:studies[key][2+Number(en)];
    $('#studyCount').textContent=String(index+1).padStart(2,'0')+' / '+studyKeys.length;
    studyButtons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      button.tabIndex=i===index ? 0 : -1;
    });
    centerStudy();
    if(focus)studyButtons[index].focus({preventScroll:true});
  }
  function present(plate,aim,focus){
    // Swap the decoded DOM node and its own empty plate in one paint.
    const before=large;
    if(before!==plate.img){
      large=plate.img;
      before.removeAttribute('id');large.id='large';
      bindPhoto(large);
      before.replaceWith(large);
    }
    studyPending=false;
    status.textContent='';
    visibleStudy=aim;
    full.dataset.angle=aim.key;
    full.dataset.surface=aim.grain?'grain':'normal';
    describeStudy(aim,focus);
    initialCrop=true;
    full.scrollTo(0,0);
    layoutPhoto();
    full.dispatchEvent(new CustomEvent('platechange',{detail:plate}));
    clearTimeout(adjacentTimer);
    const neighbors=adjacent(aim);
    // A photograph and its new lighting can decode in either order.
    // Keep the pending studio counterpart until the theme has committed.
    clearPhotos(new Set([plate.path,platePath(aim,preferred),...neighbors.map(a=>platePath(a))]));
    if(!navigator.connection?.saveData)adjacentTimer=setTimeout(()=>{
      for(const a of neighbors)loadPlate(a,theme,3).catch(()=>{});
    },140);
  }
  surface.onclick=()=>showStudy('tray',false,!intent?.grain);
  async function showStudy(key,focus=false,grain=false) {
    if(!studies[key])return;
    const id=++selection,aim=intent={key,grain};
    clearTimeout(adjacentTimer);
    studyPending=true;
    full.setAttribute('aria-busy','true');
    status.textContent=visibleStudy?'':tr('正在载入摄影原图…','Loading photograph…');
    const keep=new Set([large.dataset.asset,platePath(aim),platePath(aim,preferred)]);
    clearPhotos(keep);
    try{
      const plate=await loadPlate(aim);
      if(id!==selection||!dialog.open||studyTabs.hidden)return;
      present(plate,aim,focus);
    }catch(error){
      if(id!==selection||!dialog.open)return;
      studyPending=false;
      full.removeAttribute('aria-busy');
      status.textContent=tr('图片未载入，请点选缩略图重试。','Select a thumbnail to retry.');
      if(visibleStudy)intent=visibleStudy;
    }
  }
  function updateStudyTools(){
    $('#studyTheme').replaceChildren($('#theme '+(theme==='day'?'.moon':'.sun')).cloneNode(true));
    label($('#studyTheme'),$('#theme').title);
    $('#studyLanguage').textContent=tr('EN','中文');
    label($('#studyLanguage'),tr('Switch to English','切换至中文'));
  }
  $('#studyLanguage').onclick=()=>$('#language').click();
  $('#studyTheme').onclick=()=>toggle.click();
  function fillStrip(){
    for(const b of studyButtons){
      const img=b.firstElementChild;
      showAsset(img,photoDir()+b.dataset.study+'-thumb.webp');
      img.dataset.studio=theme;
    }
  }
  let needStrip=false;
  function openStudy(key) {
    needStrip=true;updateStudyTools();fillStrip();
    openViewer(tr('摄影图集','Studio gallery'),false,true);
    showStudy(key);
  }
  const assembly=$('#assemblyPhoto'), modes=all('[data-sleeve]');
  // A split photograph may have no src yet when its tab is pressed.
  // Join its download before asking WebKit to decode the displayed node.
  // If the studio changes mid-flight, follow the same choice in the new light.
  async function preparePaper(img,current){
    img.loading='eager';
    while(current()){
      ensureImage(img);
      const path=img.dataset.asset;
      try{
        const source=await photoSource(path,null,0);
        if(!current())return false;
        if(path!==img.dataset.asset)continue;
        if(source instanceof Blob&&img.dataset.packed!==path){
          delete img.dataset.asset;ensureImage(img);
        }
        await img.decode();
        if(path===img.dataset.asset)return current()&&img.naturalWidth>0;
      }catch{
        if(!img.dataset.asset||img.dataset.asset===path)return false;
      }
    }
    return false;
  }
  let composition=0;
  modes.forEach(b=>b.onclick=async()=>{
    const serial=++composition;
    const img=assembly.querySelector(b.dataset.sleeve==='complete'?'img:first-child':'img:nth-child(2)');
    assembly.setAttribute('aria-busy','true');
    const ready=await preparePaper(img,()=>serial===composition);
    if(serial!==composition)return;
    assembly.removeAttribute('aria-busy');
    if(!ready)return;
    modes.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    assembly.dataset.photo=b.dataset.sleeve;
    assembly.setAttribute('aria-labelledby',b.id);
  });
  $('#studiesOpen').onclick=$('#allPhotos').onclick=()=>openStudy(assembly.dataset.photo);
  all('#photoEssay [data-photo]').forEach(b=>b.onclick=()=>openStudy(b.dataset.photo));
  function nextStudy(dir,focus=false) {
    const index=(studyKeys.indexOf(intent.key)+dir+studyKeys.length)%studyKeys.length;
    showStudy(studyKeys[index],focus);
  }
  $('#prevStudy').onclick=()=>nextStudy(-1);
  $('#nextStudy').onclick=()=>nextStudy(1);
  dialog.addEventListener('keydown',event=>{
    if(event.key==='Tab'){
      const buttons=all('#viewer button,#viewer video,#full').filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length);
      const first=buttons[0],last=buttons.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus({preventScroll:true})}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus({preventScroll:true})}
    }
    if(event.defaultPrevented || studyTabs.hidden || event.metaKey || event.altKey || event.ctrlKey)return;
    const dir={ArrowLeft:-1,ArrowRight:1}[event.key];
    if(!dir)return;
    event.preventDefault();
    nextStudy(dir,true);
  });
  all('[data-full]').forEach(b=>b.onclick=()=>{
    if(b.closest('#joint'))return camera.open();
    const key=b.dataset.full;
    showAsset(large,fullSource(key));
    large.alt=shots[key][Number(en)];
    full.dataset.angle=key;
    openViewer(large.alt,false);
    full.scrollTo(0,0);
  });
  // All image sources use one native-coordinate viewer. An initial detail
  // crop on phones keeps a macro subject at least as large as its card.
  const fitPhoto=$('#fitPhoto'), pointers=new Map();
  let ratio=1,mag=1,panX=0,panY=0,fitW=0,fitH=0,gesture=null,turned=false;
  let previewKey='',ignoredUntil=0,initialCrop=true,manualZoom=false;
  const limited=(v,l,h)=>Math.max(l,Math.min(h,v));
  function drawPhoto(){
    if(!fitW||full.hidden)return;
    const boundX=Math.max(0,(fitW*mag-full.clientWidth)/2);
    const boundY=Math.max(0,(fitH*mag-full.clientHeight)/2);
    panX=limited(panX,-boundX,boundX);panY=limited(panY,-boundY,boundY);
    large.style.width=(turned?fitH:fitW)+'px';large.style.height=(turned?fitW:fitH)+'px';
    large.style.transform='translate(-50%,-50%) translate('+panX+'px,'+panY+'px) scale('+mag+')'+(turned?' rotate(-90deg)':'');
    full.classList.toggle('big',mag>1.001);
    fitPhoto.setAttribute('aria-pressed',String(mag<=1.001));
    fitPhoto.querySelector('use').setAttribute('href',mag>1.001?'#fit':'#expand');
    fitPhoto.title=mag>1.001?tr('恢复完整构图','Fit whole photo'):tr('按原尺寸查看','View actual size');
    label(fitPhoto,fitPhoto.title);
    fitPhoto.querySelector('span').textContent=mag>1.001?tr('全图','Fit'):'1:1';
    full.dataset.magnification=mag.toFixed(3);
    full.dataset.pan=[Math.round(panX),Math.round(panY)].join(',');
    full.dispatchEvent(new Event('photochange'));
  }
  function layoutPhoto(){
    // While a new gallery file is being fetched, naturalWidth, complete
    // and src still refer to the last decoded photo. Keep that photo steady
    // and the loading indication active until the requested bytes arrive.
    if(chunks.split(large.dataset.asset) && large.dataset.packed!==large.dataset.asset)return;
    if(!dialog.open||full.hidden||!large.naturalWidth||!full.clientWidth||!large.complete)return;
    const w=full.clientWidth,h=full.clientHeight;
    const rotate=vertical.matches&&full.dataset.angle==='hero';
    if(rotate!==turned)initialCrop=true;
    turned=rotate;
    const iw=turned?large.naturalHeight:large.naturalWidth;
    const ih=turned?large.naturalWidth:large.naturalHeight;
    const fit=Math.min(w/iw,h/ih,1);
    ratio=1/fit;fitW=iw*fit;fitH=ih*fit;
    const current=large.getAttribute('src');
    if(current!==previewKey||initialCrop){
      initialCrop=false;previewKey=current;manualZoom=false;
      mag=1;panX=panY=0;
      const key=full.dataset.angle;
      if(vertical.matches){
        const subject=dialog.classList.contains('jointViewer');
        const wide=complete.has(key);
        const centre=subject?({joint:.497,insert:.52,tray:.531}[key]||.5)
          :({stem:.42,mirror:.47,inside:.48,tray:.493,exploded:.437,collar:.46}[key]||.5);
        // Preserve the photographic scale of the originating card.
        const card=trigger?.querySelector('img');
        const sourceWidth=card?.getBoundingClientRect().width||0;
        const sourceHeight=card?.getBoundingClientRect().height||0;
        const fromCard=trigger?.dataset.photo===key ? Math.max(sourceWidth/fitW,sourceHeight/fitH):0;
        // Full assemblies keep breathing room at each end. Macro shots
        // cut by the original sensor bleed to the viewport at both edges.
        const bleed=h/fitH;
        const macro=subject||visibleStudy?.grain||['mirror','joint','insert','collar','grain'].includes(key);
        const focus=wide?(key==='iso'?1.26:1.03):turned?1.12:
          Math.max(macro?bleed:({tray:2.00,exploded:1.78}[key]||2.24),fromCard*1.08);
        mag=Math.max(1,Math.min(ratio,focus,bleed*(key==='iso'?1.28:turned?1.12:1.05)));
        panX=(.5-centre)*fitW*mag;
        if(turned)panY=fitH*mag*.135;
      }else if(gates[key]&&studyTabs.hidden){
        const [span,rise]=gates[key];
        mag=Math.max(1,Math.min(ratio,w*.954/(fitW*span),h*.94/(fitH*rise)));
      }else if(dialog.classList.contains('jointViewer')){
        const box=$('.jointImage').getBoundingClientRect();
        mag=Math.max(1,Math.min(ratio,Math.max(box.width/fitW,box.height/fitH)*1.14));
      }else if(trigger?.dataset.photo===key&&!complete.has(key)){
        const rect=trigger.querySelector('img')?.getBoundingClientRect();
        if(rect)mag=Math.max(1,Math.min(ratio,Math.max(rect.width/fitW,rect.height/fitH)*1.08));
      }
    }
    if(!studyPending)full.removeAttribute('aria-busy');
    drawPhoto();
  }
  function scaleAround(to,px=0,py=0){
    manualZoom=to>1.001;
    const next=limited(to,1,Math.max(2,ratio));
    panX=px-(px-panX)*next/mag;panY=py-(py-panY)*next/mag;mag=next;
    drawPhoto();
  }
  function localPoint(e){
    const box=full.getBoundingClientRect();
    return {x:e.clientX-box.x-box.width/2,y:e.clientY-box.y-box.height/2};
  }
  function sample(){
    const [a,b]=pointers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}:{...a,d:0};
  }
  function grab(moved=false){
    gesture={...sample(),px:panX,py:panY,start:mag,moved};
  }
  function bindPhoto(img){
    if(img.dataset.bound)return;
    img.dataset.bound="1";img.draggable=false;
    img.addEventListener('load',layoutPhoto);
    img.addEventListener('error',()=>full.removeAttribute('aria-busy'));
  }
  bindPhoto(large);
  new ResizeObserver(layoutPhoto).observe(full);
  full.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointers.size>=2)return;
    pointers.set(e.pointerId,localPoint(e));full.setPointerCapture(e.pointerId);
    grab(pointers.size>1);
  });
  full.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||!gesture)return;
    pointers.set(e.pointerId,localPoint(e));
    const {x,y,d}=sample(),g=gesture;
    if(!g.moved && Math.hypot(x-g.x,y-g.y)<5)return;
    g.moved=true;
    if(g.d)manualZoom=true;
    if(!manualZoom&&!studyTabs.hidden&&Math.abs(x-g.x)>Math.abs(y-g.y))return;
    full.classList.add('dragging');
    mag=limited(g.d?g.start*d/g.d:g.start,1,Math.max(2,ratio));
    panX=x-(g.x-g.px)*mag/g.start;panY=y-(g.y-g.py)*mag/g.start;
    drawPhoto();
  });
  function release(e){
    if(!pointers.has(e.pointerId))return;
    const g=gesture,pt=localPoint(e);
    pointers.delete(e.pointerId);
    if(pointers.size){grab(true);gesture.pinched=true;return}
    gesture=null;full.classList.remove('dragging');
    if(e.type!=='pointerup')return;
    const dx=pt.x-g.x,dy=pt.y-g.y;
    if(g.moved){
      ignoredUntil=performance.now()+280;
      if(!g.pinched&&g.d===0&&!manualZoom&&!studyTabs.hidden&&Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy)){
        nextStudy(dx<0?1:-1);
      }
    }else if(performance.now()>ignoredUntil){
      scaleAround(mag>=ratio*.99?1:ratio,pt.x,pt.y);
    }
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])full.addEventListener(type,release);
  fitPhoto.onclick=()=>scaleAround(mag>1.001?1:ratio);
  full.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&mag===1)return;
    e.preventDefault();
    if(e.ctrlKey){const p=localPoint(e);scaleAround(mag*Math.exp(-e.deltaY*.008),p.x,p.y)}
    else{panX-=e.deltaX;panY-=e.deltaY;drawPhoto()}
  },{passive:false});
  full.onkeydown=e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();fitPhoto.click();return}
    if(e.key==='+'||e.key==='-'){e.preventDefault();scaleAround(mag*(e.key==='+'?1.35:1/1.35));return}
    if(mag>1&&(manualZoom||studyTabs.hidden)&&e.key.startsWith('Arrow')){
      e.preventDefault();
      panX+=({ArrowLeft:60,ArrowRight:-60}[e.key]||0);panY+=({ArrowUp:60,ArrowDown:-60}[e.key]||0);
      drawPhoto();
    }
  };
  dialog.addEventListener('close',()=>{
    pointers.clear();gesture=null;initialCrop=true;previewKey='';ignoredUntil=0;
    ++selection;studyPending=false;visibleStudy=null;intent=null;
    clearTimeout(adjacentTimer);clearPhotos();
    $('#plateStatus').textContent='';
    trigger?.focus({preventScroll:true});trigger=null;
    full.removeAttribute('aria-busy');full.classList.remove('dragging');
    chunks.detach(large);delete large.dataset.packed;large.removeAttribute('src');delete large.dataset.asset;
  });
  all('[data-state]').forEach(b=>b.onclick=async()=>{
    const pair=$('.plateCompare'),state=b.dataset.state;
    pair.dataset.waiting=state;
    const img=$('[data-photo="'+state+'"] img');
    if(!await preparePaper(img,()=>pair.dataset.waiting===state))return;
    pair.dataset.show=state;
    all('[data-state]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  });
  // The fragment is read in this tab. It is never included in any media URL.
  const reviewKey = new URLSearchParams(location.hash.slice(1)).get('review');
  const internal=!!reviewKey;
  const startMovie=$('#startMovie'), loadingMovie=$('#movieStatus');
  const streams=new Map();
  let ticket=0, retryAction=null;
  function copyForEdition(el,zh,english){
    el.textContent=zh;el.dataset.en=english;
  }
  if(internal){
    copyForEdition($('.film .intro small'),'Teenage Dreams · Lazer Boomerang','Teenage Dreams · Lazer Boomerang');
    copyForEdition($('footer small'),'仅供内部评审，请勿对外转发有声链接。','Internal review only. Keep this link private.');
  }
  // Some Apple media players stall at metadata after a remote Range
  // request. Fetch the original silent film intact on first use only.
  let currentFilmBlob;
  // Some networks respond to bounded ranges while the native open-ended
  // video request waits indefinitely for its first byte. Keep the native
  // decoder if it wins. Never apply this path to a private soundtrack.
  let cancelRescue=()=>{},rangeFilm=null;
  function guardFilm(path,active,replace,fail){
    cancelRescue();
    const control=new AbortController(),size=7752474,step=320*1024;
    const count=Math.ceil(size/step),data=new Array(count);
    let next=0,done=0;
    const waiting=()=>!control.signal.aborted&&active()&&movie.readyState===0;
    const stop=cancelRescue=()=>{
      clearTimeout(delay);control.abort();
      movie.removeEventListener('loadedmetadata',stop);
    };
    async function read(i){
      const lo=i*step,hi=Math.min(size,lo+step)-1;
      const task=new AbortController(),kill=()=>task.abort();
      control.signal.addEventListener('abort',kill,{once:true});
      const deadline=setTimeout(kill,30000);
      try{
        const url=assetURL(path)+'&part='+i;
        const r=await fetch(url,{signal:task.signal,cache:'no-store',headers:{Range:'bytes='+lo+'-'+hi}});
        if(r.status!==206||r.headers.get('Content-Range')!=='bytes '+lo+'-'+hi+'/'+size)
          throw Error('Range unavailable');
        const bytes=await r.arrayBuffer();
        if(bytes.byteLength!==hi-lo+1)throw Error('Truncated response');
        return bytes;
      }finally{clearTimeout(deadline);control.signal.removeEventListener('abort',kill)}
    }
    async function worker(){
      while(waiting()&&next<count){
        const i=next++;
        try{data[i]=await read(i)}catch(err){
          if(!waiting())return;
          data[i]=await read(i);
        }
        if(!waiting())return;
        loadingMovie.textContent=tr('正在载入影片','Loading film')+' '+Math.round(100*++done/count)+'%';
      }
    }
    const delay=setTimeout(async()=>{
      if(!waiting())return;
      loadingMovie.hidden=false;
      loadingMovie.textContent=tr('正在载入影片…','Loading film…');
      try{
        await Promise.all([worker(),worker(),worker()]);
        if(!waiting())return;
        const file=new Blob(data,{type:'video/mp4'});
        if(file.size!==size)throw Error('Incomplete film');
        rangeFilm=file;
        stop();replace(file);
      }catch{
        if(waiting()){stop();fail()}
      }
    },7500);
    movie.addEventListener('loadedmetadata',stop,{once:true});
  }
  function publicFilm(path) {
    if(rangeFilm)return rangeFilm;
    if(!('webkitSupportsPresentationMode' in movie))return assetURL(path);
    if(!streams.has(path)){
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),360000);
      const task=fetch(assetURL(path),{signal:controller.signal}).then(async response=>{
        if(response.status!==200)throw Error('Incomplete film');
        const film=await response.blob();
        if(film.size!==7752474)throw Error('Truncated film');
        return film;
      }).catch(()=>{streams.delete(path);return assetURL(path)})
        .finally(()=>clearTimeout(timer));
      streams.set(path,task);
    }
    return streams.get(path);
  }
  function loadReview(title){
    if(!streams.has(title)){
      const p=unlockMovie(title,reviewKey).then(blob=>URL.createObjectURL(blob))
        .catch(error=>{streams.delete(title);throw error});
      streams.set(title,p);
    }
    return streams.get(title);
  }
  startMovie.onclick=()=>retryAction?.();
  function watch(key) {
    const id=++ticket;
    const excerpt=key==='motion';
    const name='feature', path='media/feature.mp4';
    const title=excerpt?tr('延长机构 · 影片片段','Extension sequence'):tr('为成长预留空间','Room to Grow');
    openViewer(title,true);
    const current=()=>id===ticket && dialog.open && !movie.hidden;
    movie.poster=assetURL('art/sequence.jpg');
    function fail(){
      if(!current())return;
      loadingMovie.textContent=internal?tr('未能载入配乐，请检查网络和内审链接。','Check the connection and review link.'):tr('影片未能载入','Could not load the film');
      loadingMovie.hidden=false;
      startMovie.textContent=tr('重新载入','Retry');
      startMovie.hidden=false;
      retryAction=load;
    }
    let attempt=0;
    function resume(){
      const n=++attempt;
      if(!current())return;
      loadingMovie.hidden=startMovie.hidden=true;
      movie.play().catch(()=>{
        if(!current()||n!==attempt)return;
        if(movie.error){fail();return}
        startMovie.textContent=tr('点击播放','Tap to play');
        startMovie.hidden=false;
        retryAction=resume;
      });
    }
    async function load(recovered){
      cancelRescue();
      startMovie.hidden=true;
      loadingMovie.hidden=false;
      loadingMovie.textContent=internal?tr('正在载入有声影片…','Loading film with sound…'):tr('正在载入影片…','Loading film…');
      movie.controls=false;
      try {
        const source=recovered||(internal?await loadReview(name):await publicFilm(path));
        if(!current())return;
        if(currentFilmBlob)URL.revokeObjectURL(currentFilmBlob);
        currentFilmBlob=source instanceof Blob?URL.createObjectURL(source):null;
        const url=currentFilmBlob||source;
        if(!current())return;
        movie.onerror=fail;
        movie.onplaying=()=>{startMovie.hidden=loadingMovie.hidden=true};
        movie.onloadedmetadata=()=>{if(excerpt)movie.currentTime=39.33};
        movie.ontimeupdate=()=>{
          if(excerpt && movie.currentTime>=58.84 && !movie.paused) {
            movie.pause();movie.ontimeupdate=null;
          }
        };
        movie.src=url;movie.controls=true;
        if(!internal&&!currentFilmBlob)guardFilm(path,current,load,fail);
        resume();
      }catch{fail()}
    }
    load();
  }

  all('[data-film]').forEach(b=>b.onclick=()=>watch(b.dataset.film));
  $('#closeViewer').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    cancelRescue();
    ++ticket; movie.onplaying=null;retryAction=null;startMovie.hidden=loadingMovie.hidden=true;
    movie.onloadedmetadata=movie.ontimeupdate=movie.onerror=null;
    movie.pause();movie.removeAttribute('src');movie.load();
    if(currentFilmBlob)URL.revokeObjectURL(currentFilmBlob);
    currentFilmBlob=null;
    full.classList.remove('big');

  });
  const localized=all('[data-en]').map(el=>[el,el.textContent]);
  const descriptions=all('[data-alt]').map(el=>[el,el.alt]);
  const labels=Object.entries({'.brand':'Chunli Medical','#menu':'Sections','#hamburger':'Sections','#viewsBar':'Product angles','.artbutton':'Enlarge the prosthesis','.zoom':'Enlarge','#slider':'Extension sequence','footer a':'Back to top','#closeViewer':'Close'}).flatMap(([selector,value])=>all(selector).map(el=>[el,el.getAttribute('aria-label'),value]));
  const toggle=$('#theme');
  const readyPapers=new Set();
  const withPaper=all('[data-paper],[data-framed],.cinema img');
  function ensureImage(img){
    if(img.dataset.framed)showFramed(img);
    else showAsset(img,photoDir()+(img.dataset.paper||'tray-cover.webp'));
  }
  const waiting=new Map();
  const approach=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries){
      clearTimeout(waiting.get(target));waiting.delete(target);
      if(!isIntersecting)continue;
      const display=()=>{
        waiting.delete(target);
        if(!inFrame(target)&&toCamera)return;
        readyPapers.add(target);
        ensureImage(target);
      };
      if(toCamera)waiting.set(target,setTimeout(display,920));
      else display();
    }
  },{rootMargin:'190px 0px'});
  // A deferred plate can become visible when reversing away from the
  // camera while already inside the preload margin.
  const visiblePlates=new IntersectionObserver(entries=>{
     for(const {isIntersecting,target} of entries){
       if(!isIntersecting || waiting.has(target) || toCamera)continue;
       readyPapers.add(target); ensureImage(target);
     }
  });
  for(const img of withPaper){
    if(img.closest('#home'))readyPapers.add(img);
    else{approach.observe(img);visiblePlates.observe(img)}
  }
  function applyPalette() {
    const day=theme==='day';
    document.documentElement.dataset.theme=theme;
    $('meta[name="theme-color"]').content=day?'#a2b3c4':'#070e15';
    const next=day?tr('切换至夜览','Switch to night mode'):tr('切换至日间','Switch to day mode');
    toggle.title=next;
    label(toggle,next);
    toggle.querySelector('span').textContent=day?tr('夜览','Night'):tr('日间','Day');
    for(const img of readyPapers)ensureImage(img);
    changePhoto(overview,view,false);
    camera.syncCamera();

    if(needStrip && dialog.open&&!studyTabs.hidden){fillStrip();updateStudyTools()}
  }
  // Decode the next set in parallel with the current view. Only the last
  // request may commit; a failed load leaves the working scene untouched.
  let preferred=theme, requestID=0, nextMovie=null, pendingImages=null;
  function prepareMotion(mode){
    nextMovie?.release();nextMovie=null;
    if(!inView||document.hidden)return Promise.resolve(null);
    const clip=document.createElement('video'),path=stageSource(mode);
    const request=new AbortController();
    clip.muted=clip.defaultMuted=clip.playsInline=true;
    clip.preload='auto';
    const startAt=shown;
    return new Promise(resolve=>{
      let done=false,deadline,url='';
      const release=()=>{
        request.abort();clip.removeAttribute('src');clip.load();
        if(url.startsWith('blob:'))URL.revokeObjectURL(url);
      };
      const finish=ok=>{
        if(done)return;done=true;clearTimeout(deadline);
        clip.onloadedmetadata=clip.onseeked=clip.onerror=clip.onloadeddata=null;
        if(!ok)release();
        resolve(ok?{clip,startAt,mode,url,release}:null);
      };
      nextMovie={release:()=>done?release():finish(false)};
      clip.onerror=()=>finish(false);
      clip.onloadedmetadata=()=>{clip.currentTime=(startAt-first+.25)/fps};
      clip.onloadeddata=()=>{if(startAt===first&&clip.readyState>=2)finish(true)};
      clip.onseeked=()=>{if(clip.readyState>=2)finish(true)};
      (async()=>{
        const blob=chunks.split(path)?await chunks.load(path,request.signal,0):null;
        if(done)return;
        deadline=setTimeout(()=>finish(false),10000);
        url=blob?URL.createObjectURL(blob):assetURL(path);
        clip.src=url;clip.load();
      })().catch(()=>finish(false));
    });
  }
  function inFrame(el){
    const rect=el.getBoundingClientRect();
    return rect.width>0&&rect.bottom>-52&&rect.top<innerHeight+52;
  }
  async function switchLight(){
    pendingImages?.abort();
    const imagesController=pendingImages=new AbortController();
    const id=++requestID,mode=preferred=preferred==='day'?'night':'day';
    toggle.setAttribute('aria-busy',String(mode!==theme));
    if(mode===theme){nextMovie?.release();return}
    const images=new Map();
    function decode(name){
      if(!name||images.has(name))return;
      const image=new Image();image.decoding='async';image.fetchPriority='high';
      images.set(name,chunks.decoded(image,name,imagesController.signal).then(()=>image));
    }
    function visible(){
      decode(mode+'/studio.webp');
      if(inView)decode(mode+'/studio/extension.webp');
      for(const el of all('main img')){
        if(!inFrame(el)||el.closest('#joint'))continue;
        const file=(el.dataset.packed||el.currentSrc||el.src).split('/').pop().split('?')[0];
        if(el.dataset.framed && file)decode(mode+'/'+file);
        else if(el.dataset.paper)decode(mode+'/'+el.dataset.paper);
        else if(el===overview)decode(mode+'/'+filename(view).split('/')[1]);
        else if(el.closest('.cinema'))decode(mode+'/tray-cover.webp');
      }
    }
    visible();
    const prep=prepareMotion(mode);
    const warming=camera.prepare(mode);
    const ready=()=>Promise.all(images.values());
    try{
      await Promise.all([warming,ready()]);
      const movie=await prep;
      if(id!==requestID)return;
      const count=images.size;visible();
      if(images.size!==count)await ready();
      // The dialog can open, close or change pose while the studio decodes.
      let match;
      while(id===requestID&&dialog.open&&!studyTabs.hidden&&intent){
        const aim=intent;
        try{match=await loadPlate(aim,mode)}
        catch(err){if(aim!==intent||!dialog.open)continue;throw err}
        if(aim===intent)break;
        match=null;
      }
      if(id!==requestID)return;
      holdMotion(()=>{
        menu(false);
        theme=mode;
        preload.clear();applyPalette();
        if(match&&dialog.open&&!studyTabs.hidden){++selection;present(match,intent,false)}
        else clearPhotos();
        for(const group of nearby)if(!navigator.connection?.saveData)warm(groups.get(group));
        switchStudio(movie);
      });
    }catch(error){
      if(id===requestID){
        nextMovie?.release();preferred=theme;
        toggle.title=tr('图片尚未载入，点按重试','Image unavailable. Tap to retry.');
      }
    }finally{
      if(id===requestID){nextMovie=null;toggle.setAttribute('aria-busy','false')}
    }
  }
  toggle.onclick=switchLight;
  function refresh() {
    applyPalette();
    document.documentElement.lang=en?'en':'zh-CN';
    document.title=tr('为成长预留空间 · 可延长假体 | 春立医疗','Room to Grow · Extendable prosthesis | Chunli Medical');
    localized.forEach(([el,zh])=>el.textContent=tr(zh,el.dataset.en));
    descriptions.forEach(([el,zh])=>el.alt=tr(zh,el.dataset.alt));
    labels.forEach(([el,zh,english])=>label(el,tr(zh,english)));
    all('[data-study]').forEach(b=>label(b,studies[b.dataset.study][2+Number(en)]));
    label($('#prevStudy'),tr('上一张','Previous photograph'));
    label($('#nextStudy'),tr('下一张','Next photograph'));
    label(studyTabs,tr('摄影图集','Studio gallery'));
    label($('#language'),tr('Switch to English','切换至中文'));
    $('#language span').textContent=tr('EN','中文');
    label(full,tr('点击切换原尺寸，可拖动或双指缩放','Tap for actual size. Drag to pan or pinch to zoom.'));
    ticks.forEach((b,n)=>{
      b.firstChild.textContent=marks[n][1+Number(en)];
      label(b,b.firstChild.textContent);
    });
    angle(view,false);fitting(pin);showFrameText(shown);playLabel();requestSync();
    if(dialog.open&&!studyTabs.hidden){
      $('#modalName').textContent=tr('摄影图集','Studio gallery');
      if(visibleStudy)describeStudy(visibleStudy,false);
      drawPhoto();
    }
  }
  $('#language').onclick=()=>holdMotion(()=>{en=!en;menu(false);refresh()});
  compact.addEventListener('change',refresh);
  refresh();
  // Direct local review link. Normal visits open on the hero.
  if(location.hash==='#photos'){
    $('#views').scrollIntoView({behavior:'instant'});
    $('#studiesOpen').click();
  }
})();
