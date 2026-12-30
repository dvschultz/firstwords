var requestAnimationFrame = 
    window.requestAnimationFrame ||
    window.mozRequestAnimationFrame || 
    window.webkitRequestAnimationFrame || 
    window.msRequestAnimationFrame ||
    window.oRequestAnimationFrame;

// Shorthand for $( document ).ready()
$(function() {
    FastClick.attach(document.body);

	var incanted, stand, lastHref ="", href, thisC;
    $('#text a').on('click',function(ev){
    	ev.preventDefault();
        lastHref = href;
    	href = $(this).attr('href');

    	if($(this).hasClass('selected-link')) {
    		$('#text').removeClass('selected-text');
    		$(href).removeClass('selected');
    		$(this).removeClass('selected-link');
    		$('.artboard video').each(function() { this.pause(); });
    	} else {
	    	$('#text').addClass('selected-text');
	    	$('.selected').removeClass('selected');
	    	$(href).addClass('selected');
	    	$('.selected-link').removeClass('selected-link');
	    	$(this).addClass('selected-link');

	    	$('.artboard video').each(function() { this.pause(); });
	    	var activeVideo = $(href).find('video')[0];
	    	if (activeVideo) {
	    		activeVideo.muted = true;
	    		activeVideo.currentTime = 0;
	    		var p = activeVideo.play();
	    		if (p && typeof p.catch === 'function') p.catch(function() {});
	    	}

            if( href == "#wednesday") {

                thisC = new WednesdayCanvas();

                thisC.draw = function() {
                        thisC.filter.draw();
                        thisC.drawInterval = setTimeout(function() {
                            window.requestAnimationFrame(thisC.draw);
                            // Drawing code goes here
                    }, 1000/60, thisC.ctx);
                }
                thisC.draw();
                
            }
            if(href == "#when") when();
            if(href == "#machines") machines();
            if(href == "#third") third();
    	}
        if(lastHref == "#wednesday" && $('.selected-link').attr('href') != "#wednesday") {
            thisC.filter.clear();
            clearInterval(thisC.drawInterval);
        }


    	if(href == "#incantations") {
    		incant();
    	} else {
    		clearTimeout(incanted);
    	}
    	if(href == "#standing") {
    		standing();
    	} else {
    		clearTimeout(stand);
    	}
        
    	
    });


    // third();
    deathCanvas();
    initiation();
    luminous();
    late();
    oldCanvas();
    she();
    weCanvas();
    //went();
    
});

function deathCanvas() {
    var canvas = document.getElementById('deathCanvas'),
        ctx = canvas.getContext("2d"),
        dpx = (window.devicePixelRatio) ? window.devicePixelRatio : 1,
        bsr =  ctx.webkitBackingStorePixelRatio ||
               ctx.mozBackingStorePixelRatio ||
               ctx.msBackingStorePixelRatio ||
               ctx.oBackingStorePixelRatio ||
               ctx.backingStorePixelRatio || 1,
        ratio = dpx/bsr,
        orientation;
        

        canvas.height = window.innerHeight*ratio;
        canvas.width = window.innerWidth*ratio;

        if(ratio > 1) {
            var scale = 1/ratio;
            canvas.style.webkitTransform = canvas.style.transform = canvas.style.mozTransform = "scale("+scale+")";
        }

        var cProp = canvas.height/canvas.width;
        if(cProp >= 1) { 
            orientation = 'portrait';
        } else {
            orientation = 'landscape';
        }

        ctx.globalCompositeOperation = "screen";

        var skull = new Image();
        skull.onload = function() {
            var prop = skull.height/skull.width,
                x,y,h,w;
            if (orientation == 'portrait') {
                x = 10;
                w = canvas.width-20;
                h = w*prop;
                y = (canvas.height-h)/2;
            } else {
                y = canvas.height/6;
                h = canvas.height*.66;
                w = h/prop;
                x = (canvas.width-w)/2;
            }
            ctx.drawImage(skull,x,y,w,h);
        }
        skull.src = "img/death/skull2.jpg";

        var c = new Image();
        c.onload = function() {
            var prop = c.height/c.width,
                x,y,h,w;
            y = 10;
            h = canvas.height*.25;
            w = h/prop;
            x = (canvas.width-w)/2;
            ctx.drawImage(c,x,y,w,h);
        }
        c.src = "img/death/ceiling2.jpg";

        var wt = new Image();
        wt.onload = function() {
            var prop = wt.height/wt.width,
                x,y,h,w;
            
            h = canvas.height*.3;
            y = canvas.height-(h/.75);
            w = h/prop;
            x = (canvas.width/2)-w;
            ctx.drawImage(wt,x,y,w,h);
        }
        wt.src = "img/death/witches.jpg";

        var s = new Image();
        s.onload = function() {
            var prop = s.height/s.width,
                x,y,h,w;
            
            h = canvas.height*.2;
            y = (canvas.height/2)-h/2;
            w = h/prop;
            x = (canvas.width/2)+h*.8;
            ctx.globalCompositeOperation = "add";
            ctx.drawImage(s,x,y,w,h);
            ctx.globalCompositeOperation = "screen";
        }
        s.src = "img/death/snake2.jpg";

}

function late() {
	var markup = '<div id="late-group">',
		deg = 0;
	for(var i = 1; i <61; i++) {
		// var color = (255 * (60-i)/60);
		// var rgb = 'rgb('+color+','+color+','+color+')';
		markup+= '<div id="late' + i + '" style="-webkit-transform: rotateX(' + deg + 'deg); transform: rotateX(' + deg + 'deg); background-image: url(img/late/late'+i+'.png)"></div>';
		deg+=6;
	}

	markup += '</div>';
	$('#late').append(markup);
}

function machines() {
    var renderer;
    var scene;
    var camera;

    function init() {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);

        renderer = new THREE.WebGLRenderer();
        renderer.setClearColor(0x222222, 1.0);
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMapEnabled = true;

        // create torus
        var geometry = new THREE.SphereGeometry( 2, 32, 32 );
		var waveTexture = THREE.ImageUtils.loadTexture("img/wave2.jpg");
        
        var waveMaterial = new THREE.MeshBasicMaterial();
        waveMaterial.map = waveTexture;
		var sphere = new THREE.Mesh( geometry, waveMaterial );
		sphere.name = 'sphere';
		scene.add( sphere );

        var torusGeometry = new THREE.TorusGeometry( 3, .5, 36, 50 );
        var waveTexture = THREE.ImageUtils.loadTexture("img/wave4c.jpg");
        waveTexture.wrapS = waveTexture.wrapT = THREE.RepeatWrapping;
        waveTexture.repeat.set(5,1);
        var waveMaterial = new THREE.MeshBasicMaterial();
        waveMaterial.map = waveTexture;
        var torusMesh = new THREE.Mesh(torusGeometry, waveMaterial);
        torusMesh.rotation.y = Math.PI/2;
        torusMesh.name = 'torus1';
        scene.add(torusMesh);

        var torusGeometry = new THREE.TorusGeometry( 4.5, .5, 36, 50 );
        var waveTexture = THREE.ImageUtils.loadTexture("img/wave2b.jpg");
        // waveTexture.wrapS = waveTexture.wrapT = THREE.RepeatWrapping;
        // waveTexture.repeat.set( 21, 1 );
        var waveMaterial = new THREE.MeshBasicMaterial();
        waveMaterial.map = waveTexture;
        var torusMesh = new THREE.Mesh(torusGeometry, waveMaterial);
        torusMesh.rotation.y = Math.PI/2;
        torusMesh.name = 'torus2';
        scene.add(torusMesh);


        camera.position.x = 20;
        camera.position.y = 0;
        camera.position.z = 0;
        camera.lookAt(scene.position);


        document.getElementById('machines').appendChild(renderer.domElement);

        // call the render function, after the first render, interval is determined
        // by requestAnimationFrame
        render();
    }

    function createEarthMaterial() {
        var earthTexture = THREE.ImageUtils.loadTexture("img/stripe2.gif");
        earthTexture.wrapS = earthTexture.wrapT = THREE.RepeatWrapping;
        earthTexture.repeat.set( 21, 1 );
        var earthMaterial = new THREE.MeshBasicMaterial();
        earthMaterial.map = earthTexture;
        return earthMaterial;
    }

    function render() {
        scene.getObjectByName('sphere').rotation.y+=.015;
        scene.getObjectByName('torus1').rotation.y+=.01;
        scene.getObjectByName('torus1').rotation.x+=.01;
        scene.getObjectByName('torus2').rotation.z+=.005;
        renderer.render(scene, camera);
        requestAnimationFrame(render);
    }

    function handleResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

   	init();
    // calls the handleResize function when the window is resized
    window.addEventListener('resize', handleResize, false);
}
function oldCanvas() {
	var canvas = document.getElementById('oldCanvas'),
		ctx = canvas.getContext("2d"),
		dpx = (window.devicePixelRatio) ? window.devicePixelRatio : 1,
		bsr =  ctx.webkitBackingStorePixelRatio ||
               ctx.mozBackingStorePixelRatio ||
               ctx.msBackingStorePixelRatio ||
               ctx.oBackingStorePixelRatio ||
               ctx.backingStorePixelRatio || 1,
    	ratio = dpx/bsr,
    	orientation;
    	
    	canvas.height = window.innerHeight*ratio;
		canvas.width = window.innerWidth*ratio;

        if(ratio > 1) {
            var scale = 1/ratio;
            canvas.style.webkitTransform = canvas.style.transform = canvas.style.mozTransform = "scale("+scale+")";
        }

		var cProp = canvas.height/canvas.width;
		if(cProp >= 1) { 
			orientation = 'portrait';
		} else {
			orientation = 'landscape';
		}

		ctx.globalCompositeOperation = "multiply";

		var shell = new Image();
		shell.onload = function() {
			var prop = shell.height/shell.width,
				x,y,h,w;

            y = 15;
            h = (canvas.height/3);
            w = h/prop;
            
			if (orientation == 'portrait') {
                x = (canvas.width/2);
            } else {
    			x = (canvas.width/2)+(w*.75);
            }
            ctx.drawImage(shell,x,y,w,h);
		}
		shell.src = "img/old/shell.jpg";

		var ax = new Image();
		ax.onload = function() {
			var prop = ax.height/ax.width,
				x,y,h,w;
			if (orientation == 'portrait') {
				y = (canvas.height/6);
				h = canvas.height/2;
				w = h/prop;
				x = (canvas.width/2)-(w+20);
				ctx.drawImage(ax,x,y,w,h);
			} else {
				w = canvas.width*.4;
				h = w*prop;
				y = (canvas.height/3)-(h/2);
				x = (canvas.width/10);
				ctx.drawImage(ax,x,y,w,h);
			}
			
		}
		if (orientation == 'portrait') {
			ax.src = "img/old/ax.jpg";
		} else {
			ax.src = "img/old/ax-h.jpg";
		}

		var thing = new Image();
		thing.onload = function() {
			var prop = thing.height/thing.width,
				x,y,h,w;
			h = (canvas.height/5)*3;
			y = canvas.height-(h+25);
			w = h/prop;
			x = (canvas.width/2)+30;

			ctx.drawImage(thing,x,y,w,h);
		}
		thing.src = "img/old/thing.jpg";

		var stripe = new Image();
		stripe.onload = function() {
			var prop = stripe.height/stripe.width,
				x,y,h,w;
			
			y = canvas.height/5;
			h = canvas.height-y;
			w = h/prop;
			x = (canvas.width-w)/2;
			ctx.drawImage(stripe,x,y,w,h);
		}
		stripe.src = "img/old/stripe.jpg";

		var bg = new Image();
		bg.onload = function() {
			var prop = bg.height/bg.width,
				x,y,h,w;
			y = 0;
			h = canvas.height;
			w = h/prop;
			x = 0;
			for ( xw = 0; xw < canvas.width; xw+=(w+2)) {
				ctx.drawImage(bg,xw,y,w,h);
			}
			for ( xw = 0; xw < canvas.width; xw+=(w+2)) {
				ctx.fillStyle = "black";
				ctx.fillRect((xw-2),0,2,canvas.height);
			}
		}
		bg.src = "img/old/bg.jpg";
		

}

function incant() {
	incanted = window.setInterval(function(){
		var curr = $('.incant');
		if( curr.next('div').length > 0 ) {
			curr.next().addClass('incant');
		} else {
			$('#incantations').find('div:first-child').addClass('incant');
		}
		curr.removeClass('incant');
	},2000); 
}
function initiation() {
}

function luminous() {

    // if ( ! Detector.webgl ) Detector.addGetWebGLMessage();

    var camera, scene, renderer,
        light1,light2,light3,light4;

    var clock = new THREE.Clock();

    function init() {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 1000);
        camera.position.z = 100;

        renderer = new THREE.WebGLRenderer();
        renderer.setClearColor(0x000000, 1.0);
        renderer.setSize(window.innerWidth, window.innerHeight);
        

        var square = new THREE.PlaneBufferGeometry(40, 40);
        var tall = new THREE.PlaneBufferGeometry(20, 40);
        var vTall = new THREE.PlaneBufferGeometry(10, 40);
        

        var f2 = THREE.ImageUtils.loadTexture("img/flags/flag2.jpg");
        var f3 = THREE.ImageUtils.loadTexture("img/flags/flag3.jpg");
        var f4 = THREE.ImageUtils.loadTexture("img/flags/flag4.jpg");
        var f5 = THREE.ImageUtils.loadTexture("img/flags/flag5.jpg");
        var f6 = THREE.ImageUtils.loadTexture("img/flags/flag6.jpg");
        var f7 = THREE.ImageUtils.loadTexture("img/flags/flag7.jpg");
        var f8 = THREE.ImageUtils.loadTexture("img/flags/flag8.jpg");
        var f9 = THREE.ImageUtils.loadTexture("img/flags/flag9.jpg");
        var f10 = THREE.ImageUtils.loadTexture("img/flags/flag10.jpg");
        var f11 = THREE.ImageUtils.loadTexture("img/flags/flag11.jpg");
        var f12 = THREE.ImageUtils.loadTexture("img/flags/flag12.jpg");

        

        
        var f2Material = new THREE.MeshPhongMaterial();
        f2Material.map = f2;
        f2Material.transparent = true;
        f2Material.alphaMap = f2;
        var f2plane = new THREE.Mesh(tall, f2Material );
        scene.add(f2plane);
        f2plane.position.x = -25;
        f2plane.position.y = -25;
        f2plane.position.z = -20;

        var f3Material = new THREE.MeshPhongMaterial();
        f3Material.map = f3;
        f3Material.transparent = true;
        f3Material.alphaMap = f3;
        var f3plane = new THREE.Mesh(tall, f3Material );
        scene.add(f3plane);
        f3plane.position.x = -10;
        f3plane.position.y = 30;
        f3plane.position.z = -5;

        var f9Material = new THREE.MeshPhongMaterial();
        f9Material.map = f9;
        f9Material.transparent = true;
        f9Material.alphaMap = f9;
        var f9plane = new THREE.Mesh(square, f9Material );
        scene.add(f9plane);
        f9plane.position.z = -25;

        var f11Material = new THREE.MeshPhongMaterial();
        f11Material.map = f11;
        f11Material.transparent = true;
        f11Material.alphaMap = f11;
        var f11plane = new THREE.Mesh(vTall, f11Material );
        scene.add(f11plane);
        f11plane.position.x = 20;
        f11plane.position.y = 20;
        f11plane.position.z = -15;

        var f5Material = new THREE.MeshPhongMaterial();
        f5Material.map = f11;
        f5Material.transparent = true;
        f5Material.alphaMap = f11;
        var f5plane = new THREE.Mesh(tall, f5Material );
        scene.add(f5plane);
        f5plane.position.x = 40;
        f5plane.position.y = -30;
        f5plane.position.z = -50;


        var sphere = new THREE.SphereGeometry( 0.5, 16, 8 );

        for (var i = 0; i < 4; i++) {

        light1 = new THREE.PointLight( 0xff0040, 2, 20 );
        light1.name = "light1-"+i;
        //light1.add( new THREE.Mesh( sphere, new THREE.MeshBasicMaterial( { color: 0xff0040 } ) ) );
        light1.position.set();
        scene.add( light1 );

        light2 = new THREE.PointLight( 0x0040ff, 2, 20 );
        //light2.add( new THREE.Mesh( sphere, new THREE.MeshBasicMaterial( { color: 0x0040ff } ) ) );
        light2.name = "light2-"+i;
        scene.add( light2 );

        light3 = new THREE.PointLight( 0x80ff80, 2, 20 );
        //light3.add( new THREE.Mesh( sphere, new THREE.MeshBasicMaterial( { color: 0x80ff80 } ) ) );
        light3.name = "light3-"+i;
        scene.add( light3 );

        light4 = new THREE.PointLight( 0xffaa00, 2, 20 );
        //light4.add( new THREE.Mesh( sphere, new THREE.MeshBasicMaterial( { color: 0xffaa00 } ) ) );
        light4.name = "light4-"+i;
        scene.add( light4 );
    }
        
        document.getElementById('luminous').appendChild(renderer.domElement);
        render();
    }

    function render() {
        requestAnimationFrame(render);

        var time = Date.now() * 0.0005;
        var delta = clock.getDelta();

        // if( object ) object.rotation.y -= 0.5 * delta;


        scene.getObjectByName('light1-0').position.x = Math.sin( time * 0.7 ) * 30;
        scene.getObjectByName('light1-0').position.y = Math.cos( time * 0.5 ) * 40;
        scene.getObjectByName('light1-0').position.z = Math.cos( time * 0.3 ) * 30;
        scene.getObjectByName('light1-1').position.x = Math.sin( -time * 0.7 ) * 60;
        scene.getObjectByName('light1-1').position.y = Math.cos( -time * 0.5 ) * 80;
        scene.getObjectByName('light1-1').position.z = Math.cos( -time * 0.3 ) * 60;
        scene.getObjectByName('light1-2').position.x = Math.sin( -time * 0.7 ) * 30;
        scene.getObjectByName('light1-2').position.y = Math.sin( time * 0.3 ) * 40;
        scene.getObjectByName('light1-2').position.z = Math.cos( -time * 0.3 ) * 30;
        scene.getObjectByName('light1-3').position.x = Math.sin( time * 0.7 ) * 30;
        scene.getObjectByName('light1-3').position.y = Math.cos( time * 1.3 ) * 40;
        scene.getObjectByName('light1-3').position.z = Math.cos( -time * 0.3 ) * 30;

        scene.getObjectByName('light2-0').position.x = Math.cos( time * 0.3 ) * 30;
        scene.getObjectByName('light2-0').position.y = Math.sin( time * 0.5 ) * 40;
        scene.getObjectByName('light2-0').position.z = Math.sin( time * 0.7 ) * 30;
        scene.getObjectByName('light2-1').position.x = Math.cos( -time * 0.3 ) * 60;
        scene.getObjectByName('light2-1').position.y = Math.sin( -time * 0.5 ) * 80;
        scene.getObjectByName('light2-1').position.z = Math.sin( -time * 0.7 ) * 60;
        scene.getObjectByName('light2-2').position.x = Math.sin( time * 0.5 ) * 30;
        scene.getObjectByName('light2-2').position.y = Math.sin( -time * 0.5 ) * 40;
        scene.getObjectByName('light2-2').position.z = Math.sin( -time * 0.7 ) * 30;
        scene.getObjectByName('light2-3').position.x = Math.cos( time * 0.9 ) * 30;
        scene.getObjectByName('light2-3').position.y = Math.cos( time * 1.5 ) * 40;
        scene.getObjectByName('light2-3').position.z = Math.sin( -time * 0.7 ) * 30;

        scene.getObjectByName('light3-0').position.x = Math.sin( time * 0.7 ) * 30;
        scene.getObjectByName('light3-0').position.y = Math.cos( time * 0.3 ) * 40;
        scene.getObjectByName('light3-0').position.z = Math.sin( time * 0.5 ) * 30;
        scene.getObjectByName('light3-1').position.x = Math.sin( time * 0.7 ) * 60;
        scene.getObjectByName('light3-1').position.y = Math.cos( time * 0.3 ) * 80;
        scene.getObjectByName('light3-1').position.z = Math.sin( time * 0.5 ) * 60;
        scene.getObjectByName('light3-2').position.x = Math.sin( time * 1.5 ) * 30;
        scene.getObjectByName('light3-2').position.y = Math.cos( time * 1.3 ) * 40;
        scene.getObjectByName('light3-2').position.z = Math.sin( time * 0.5 ) * 30;
        scene.getObjectByName('light3-3').position.x = Math.cos( time * 1.5 ) * 30;
        scene.getObjectByName('light3-3').position.y = Math.cos( time * -1.3 ) * 40;
        scene.getObjectByName('light3-3').position.z = Math.cos( -time * 0.5 ) * 30;

        scene.getObjectByName('light4-0').position.x = Math.sin( time * 0.3 ) * 30;
        scene.getObjectByName('light4-0').position.y = Math.cos( time * 0.7 ) * 40;
        scene.getObjectByName('light4-0').position.z = Math.sin( time * 0.5 ) * 30;
        scene.getObjectByName('light4-1').position.x = Math.sin( time * 0.7 ) * 60;
        scene.getObjectByName('light4-1').position.y = Math.cos( time * 0.3 ) * 80;
        scene.getObjectByName('light4-1').position.z = Math.sin( time * 0.5 ) * 60;
        scene.getObjectByName('light4-2').position.x = Math.cos( -time * 1.3 ) * 30;
        scene.getObjectByName('light4-2').position.y = Math.cos( time * 0.7 ) * 40;
        scene.getObjectByName('light4-2').position.z = Math.sin( time * 0.3 ) * 30;
        scene.getObjectByName('light4-3').position.x = Math.sin( -time * 1.3 ) * 30;
        scene.getObjectByName('light4-3').position.y = Math.cos( time * 1.7 ) * 40;
        scene.getObjectByName('light4-3').position.z = Math.cos( time * 0.5 ) * 30;

        renderer.render(scene, camera);
    }

    function handleResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    init();
    // calls the handleResize function when the window is resized
    window.addEventListener('resize', handleResize, false);
}

function she() {
}
function standing() {
	stand = window.setInterval(function(){
		var curr = $('.stand');
		if( curr.next('div').length > 0 ) {
			curr.next().addClass('stand');
		} else {
			$('#standing').find('div:first-child').addClass('stand');
		}
		curr.removeClass('stand');
	},150); 
}

function third() {
    var renderer;
    var scene;
    var camera;
    speed = .05;

    function init() {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);

        renderer = new THREE.WebGLRenderer();
        renderer.setClearColor(0x000000, 1.0);
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMapEnabled = true;
        // renderer.shadowMapType = THREE.PCFSoftShadowMap;
        

        var planeGeometry = new THREE.PlaneBufferGeometry(20, 20);
        var planeMaterial = new THREE.MeshLambertMaterial({color: 0xcccccc});
        var plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.rotation.x = -0.5 * Math.PI;
        plane.position.set( 0, 0, 0 );
        plane.castShadow = true;
        plane.receiveShadow = true;
        scene.add(plane);

        // create sphere
        var sphereGeometry = new THREE.SphereGeometry( 2.5, 30, 30 ); 
        //var sphereMaterial = new THREE.MeshLambertMaterial( {color: 0xffffff} ); 

        var earthTexture = THREE.ImageUtils.loadTexture("img/texture3.gif");
        earthTexture.wrapS = earthTexture.wrapT = THREE.RepeatWrapping;
        earthTexture.repeat.set( 30, 13 );
        var earthMaterial = new THREE.MeshLambertMaterial();
        earthMaterial.map = earthTexture;

        var sphere = new THREE.Mesh( sphereGeometry, earthMaterial ); 
        sphere.name = 'sphere';
        sphere.castShadow = true;
        sphere.receiveShadow = true;
        sphere.position.set( 0, -3.5, 0 );
        scene.add( sphere );

        var sphere2Geometry = new THREE.SphereGeometry( .1, 3, 3 ); 
        var sphere2Material = new THREE.MeshBasicMaterial( {color: 0xffff00, transparent:true, opacity:0} ); 
        var sphere2 = new THREE.Mesh( sphere2Geometry, sphere2Material ); 
        sphere2.position.set( 0, -5, 0 );
        scene.add( sphere2 );
        var sphere3 = new THREE.Mesh( sphere2Geometry, sphere2Material ); 
        sphere3.position.set( 0, 5, 0 );
        scene.add( sphere3 );

        var spotLight = new THREE.SpotLight(0x124dba,1.0);
        //spotLight.rotation.x = -0.5 * Math.PI;
        spotLight.position.set(10,-3.5,0);
        spotLight.target = sphere2;
        spotLight.shadowCameraNear = 1;
        spotLight.shadowCameraFar = 8;
        scene.add(spotLight);

        var spotLight2 = new THREE.SpotLight(0xff006c,1.0);
        //spotLight.rotation.x = -0.5 * Math.PI;
        spotLight2.position.set(10,3.5,0);
        spotLight2.target = sphere3;
        spotLight2.shadowCameraNear = 1;
        spotLight2.shadowCameraFar = 8;
        scene.add(spotLight2);
        

        camera.position.x = 20;
        camera.position.y = .5;
        camera.position.z = 0;
        camera.lookAt(scene.position);
        
        document.getElementById('third').appendChild(renderer.domElement);
        render();
    }

    function render() {
    	var s = scene.getObjectByName('sphere');
        s.position.y+=speed;
        if(s.position.y > 4) {
        	speed = -.05;
        } else if (s.position.y < -4) {
        	speed = .05;
        }
        renderer.render(scene, camera);

        requestAnimationFrame(render);

        
        // } else if (s.position.y > 3.75) {
        // 	speed = speed/2;
        // }
    }

    function handleResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

   	init();
    // calls the handleResize function when the window is resized
    window.addEventListener('resize', handleResize, false);
}

function when() {
    var renderer;
    var scene;
    var camera;

    function init() {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);

        renderer = new THREE.WebGLRenderer();
        renderer.setClearColor(0x000000, 1.0);
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMapEnabled = true;

        // create torus
        var torusGeometry = new THREE.TorusGeometry( 5, 1, 36, 50 );
        var torusMaterial = createEarthMaterial();
        var torusMesh = new THREE.Mesh(torusGeometry, torusMaterial);
        torusMesh.rotation.x = Math.PI/2;
        torusMesh.name = 'torus';
        scene.add(torusMesh);


        camera.position.x = 20;
        camera.position.y = -3;
        camera.position.z = 0;
        camera.lookAt(scene.position);


        document.getElementById('when').appendChild(renderer.domElement);

        // call the render function, after the first render, interval is determined
        // by requestAnimationFrame
        render();
    }

    function createEarthMaterial() {
        var earthTexture = THREE.ImageUtils.loadTexture("img/stripe2.gif");
        earthTexture.wrapS = earthTexture.wrapT = THREE.RepeatWrapping;
        earthTexture.repeat.set( 21, 1 );
        var earthMaterial = new THREE.MeshBasicMaterial();
        earthMaterial.map = earthTexture;
        return earthMaterial;
    }

    function render() {
        scene.getObjectByName('torus').rotation.z+=.01;
        renderer.render(scene, camera);
        requestAnimationFrame(render);
    }

    function handleResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

   	init();
    // calls the handleResize function when the window is resized
    window.addEventListener('resize', handleResize, false);
}

// function went() {
//     var renderer;
//     var scene;
//     var camera;

//     function init() {
//         scene = new THREE.Scene();
//         camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 1000);
//         camera.position.z = 1000;

//         renderer = new THREE.WebGLRenderer();
//         renderer.setClearColor(0x000000, 1.0);
//         renderer.setSize(window.innerWidth, window.innerHeight);
//         renderer.shadowMapEnabled = true;

//        var planeGeometry = new THREE.PlaneBufferGeometry(1000, 1000);
        
//         var material = new THREE.ShaderMaterial( {
//             vertexShader: document.getElementById( 'vertexShader' ).textContent,
//             fragmentShader: document.getElementById( 'fragmentShader' ).textContent
//         } );

//         // var planeMaterial = new THREE.MeshBasicMaterial({color: 0xffffff});
//         var plane = new THREE.Mesh(planeGeometry, material  );
//         scene.add(plane);
//         // plane.position.z = -25;


//         document.getElementById('went').appendChild(renderer.domElement);

//         render();
//     }

//     function createEarthMaterial() {
//         var earthTexture = THREE.ImageUtils.loadTexture("img/stripe2.gif");
//         earthTexture.wrapS = earthTexture.wrapT = THREE.RepeatWrapping;
//         earthTexture.repeat.set( 21, 1 );
//         var earthMaterial = new THREE.MeshBasicMaterial();
//         earthMaterial.map = earthTexture;
//         return earthMaterial;
//     }

//     function render() {
//         renderer.render(scene, camera);
//         requestAnimationFrame(render);
//     }

//     function handleResize() {
//         camera.aspect = window.innerWidth / window.innerHeight;
//         camera.updateProjectionMatrix();
//         renderer.setSize(window.innerWidth, window.innerHeight);
//     }

//     init();
//     // calls the handleResize function when the window is resized
//     window.addEventListener('resize', handleResize, false);
// }

function weCanvas() {
	var canvas = document.getElementById('weCanvas'),
		ctx = canvas.getContext("2d"),
		dpx = (window.devicePixelRatio) ? window.devicePixelRatio : 1,
		bsr =  ctx.webkitBackingStorePixelRatio ||
               ctx.mozBackingStorePixelRatio ||
               ctx.msBackingStorePixelRatio ||
               ctx.oBackingStorePixelRatio ||
               ctx.backingStorePixelRatio || 1,
    	ratio = dpx/bsr,
    	orientation;
    	

    	canvas.height = window.innerHeight*ratio;
		canvas.width = window.innerWidth*ratio;

        if(ratio > 1) {
            var scale = 1/ratio;
            canvas.style.webkitTransform = canvas.style.transform = canvas.style.mozTransform = "scale("+scale+")";
        }

		var cProp = canvas.height/canvas.width;
		if(cProp >= 1) { 
			orientation = 'portrait';
		} else {
			orientation = 'landscape';
		}

		ctx.globalCompositeOperation = "multiply";

		var img = new Image();
		img.onload = function() {
			var prop = img.height/img.width,
				x,y,h,w;
			if (orientation == 'portrait') {
				x = 10;
				w = canvas.width-20;
				h = w*prop;
				y = (canvas.height-h)/2;
			} else {
				y = canvas.height/4;
				h = canvas.height/2;
				w = h/prop;
				x = (canvas.width-w)/2;
			}
			ctx.drawImage(img,x,y,w,h);
		}
		img.src = "img/we.jpg";

		var gradient = ctx.createLinearGradient(0,0,window.innerWidth,0);
		gradient.addColorStop(0, "#627883");
		gradient.addColorStop(1, "#855964");
		ctx.fillStyle = gradient;
		ctx.fillRect(0,0,canvas.width,canvas.height);

}

function WednesdayCanvas(requestAnimationFrame) {
	filters = {} || filters;
    this.drawInterval;
 
	(function() {
		filters.ColorChannel = {
			RED: 0,
			GREEN: 1,
			BLUE: 2,
			ALPHA: 3
		};

		filters.Point = function(x, y) {
			this.x = x || 0;
			this.y = y || 0;
		};

		filters.DisplacementMap = function(source, map, target, point, scaleX, scaleY, channelX, channelY) {
			this.source = source;
			this.map = map;
			this.target = target;
			this.sourceCtx = this.source.getContext("2d");
			this.mapCtx = this.map.getContext("2d");
			this.targetCtx = this.target.getContext("2d");
			this.point = point || new filters.Point();
			this.scaleX = scaleX || 0;
			this.scaleY = scaleY || 0;
			this.channelX = 0;
			this.channelY = 0;
		};

		var p = filters.DisplacementMap.prototype;

        p.clear = function() {
            this.mapCtx.clearRect(0,0,1000,1000);
            this.sourceCtx.clearRect(0,0,1000,1000);
            this.targetCtx.clearRect(0,0,1000,1000);
        };

		p.draw = function() {
			if (this.scaleX < 40) {
				this.scaleX+=2;
			}
			if (this.scaleY < 40) {
				this.scaleY+=2;
			}
			if (this.point.x < 100) {
				this.point.x+=4;
			}
			if (this.point.y < 40) {
				this.point.y+=2;
			}
			//console.log(this.scaleX)
			var sourceData = this.sourceCtx.getImageData(0, 0, this.source.width, this.source.height);
			var mapData = this.mapCtx.getImageData(0, 0, this.map.width, this.map.height);
			var targetDataX = this.sourceCtx.getImageData(0, 0, this.source.width,  this.source.height);
			var targetDataY = this.sourceCtx.getImageData(0, 0, this.source.width,  this.source.height);
			var pixelsLength = mapData.data.length / 4;
			var colorValue,
				alphaValue,
				ratio,
				ratioWithAlpha,
				pixelShift,
				sourcePosition,
				targetPosition,
				x,
				y;
			var i = 0;
			while(i < pixelsLength) {
				x = ((i % this.map.width) + this.point.x) | 0;
				y = (((i / this.map.width) | 0) + this.point.y) | 0;
				colorValue = mapData.data[i*4+this.channelX];
				alphaValue = mapData.data[i*4+filters.ColorChannel.ALPHA];
				ratio = (colorValue / 0xFF * 2) -1;
				ratioWithAlpha = ratio * (alphaValue / 0xFF);
				pixelShift = (ratioWithAlpha * this.scaleX | 0);
				sourcePosition = (this.source.width * y) + x;
				targetPosition = (this.target.width * y) + x + pixelShift;
				this.setPixels(targetDataX, targetPosition, sourceData, sourcePosition);
				i++;
			}
			i = 0;
			while(i < pixelsLength) {
				x = ((i % this.map.width) + this.point.x) | 0;
				y = (((i / this.map.width) | 0) + this.point.y) | 0;
				colorValue = mapData.data[i*4+this.channelY];
				alphaValue = mapData.data[i*4+filters.ColorChannel.ALPHA];
				ratio = (colorValue / 0xFF * 2) -1;
				ratioWithAlpha = ratio * (alphaValue / 0xFF);
				pixelShift = (ratioWithAlpha * this.scaleY | 0);
				sourcePosition = (this.source.width * y) + x;
				targetPosition = (this.target.width * (y + pixelShift)) + x;
				this.setPixels(targetDataY, targetPosition, targetDataX, sourcePosition);
				i++;
			}
			this.targetCtx.putImageData(targetDataY,0,0,0,0,1000, 1000);

		};
		p.setPixels = function(target, pos, source, i) {
			target.data[i*4] = source.data[pos*4];
			target.data[i*4+1] = source.data[pos*4+1];
			target.data[i*4+2] = source.data[pos*4+2];
			target.data[i*4+3] = source.data[pos*4+3];
		};
	})();

	// this.dpx = (window.devicePixelRatio) ? window.devicePixelRatio : 1;
	// this.bsr =  ctx.webkitBackingStorePixelRatio ||
 //               ctx.mozBackingStorePixelRatio ||
 //               ctx.msBackingStorePixelRatio ||
 //               ctx.oBackingStorePixelRatio ||
 //               ctx.backingStorePixelRatio || 1;
 //    this.ratio = dpx/bsr;
    
    this.imageMap = $("#img-map")[0];
    this.imageSource = $("#img-source")[0];
    this.source = $("#source")[0];
    this.sourceCtx;
    this.map = $("#map")[0];
    this.mapCtx;
    this.canvas = $("#canvas")[0];
    this.filter;
    this.requestAnimationFrame = requestAnimationFrame;

this.start = function() {
	this.createSource();
	this.createMap();
	this.createFilter();
}

this.createSource = function() {
	this.sourceCtx = this.source.getContext("2d");
	this.sourceCtx.drawImage(this.imageSource, 0, 0, this.imageSource.width,  this.imageSource.height);
}

this.createMap = function () {
	this.mapCtx = this.map.getContext("2d");
	this.mapCtx.drawImage(this.imageMap, 0, 0, this.imageMap.width,  this.imageMap.height);
}

function RGBToCSS(r, g, b) {
	var hex = r << 16 | g << 8 | b;
	var str = hex.toString(16);
	while (str.length < 6) str = "0" + str;
	return "#" + str.toUpperCase();
}

this.createFilter = function() {
	this.filter = new filters.DisplacementMap(source, map, canvas);
}
    this.start();
}


