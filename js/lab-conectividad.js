// ISLA CERO — Laboratorio de Conectividad Funcional (Fases 1-4)
// ========================================================================
// Módulo de instrumentación OPCIONAL, DESACTIVADO por defecto.
// Solo es cargado por las pruebas de integración (tests/lab-conectividad.test.mjs).
// NUNCA es cargado por index.html, por lo que no altera el comportamiento productivo.
// Cuando está desactivado, todos sus métodos son no-ops (costo nulo).
//
// Propósito:
//  - Fase 1: verificar qué módulos/funciones están realmente conectados.
//  - Fase 2: registrar cadenas causales entre sistemas.
//  - Fase 3/4: ejecutar experimentos y clasificar resultados.
//
// Cada entrada de cadena causal:
//   {id,t,day,time,entityId,need,detectedBy,decision,scheduled,destination,
//    executed,result,persistent,fail,phase,source}
(function ISLA_LAB_CONECTIVIDAD(){
  'use strict';

  var lab={
    version:'isla-cero-lab-conectividad-1.0',
    enabled:false,
    hooksInstalled:false,
    chain:[],
    maxChain:4096,
    seq:0,
    results:[],
    experiments:[],
    _ctx:null,

    now:function(){
      return typeof performance!=='undefined'&&typeof performance.now==='function'
        ?performance.now():Date.now();
    },

    // Registro de una eslabón de la cadena causal. No-op si está desactivado.
    record:function(entry){
      if(!this.enabled)return null;
      if(!entry||typeof entry!=='object')return null;
      var e={
        id:'lab-'+(++this.seq),
        t:entry.t!=null?entry.t:this.now(),
        day:typeof S!=='undefined'&&Number.isFinite(S.d)?S.d:1,
        time:typeof S!=='undefined'&&Number.isFinite(S.t)?S.t:0,
        entityId:entry.entityId||'',
        need:entry.need||'',
        detectedBy:entry.detectedBy||'',
        decision:entry.decision||'',
        scheduled:entry.scheduled||'',
        destination:entry.destination||'',
        executed:entry.executed||'',
        result:entry.result||'',
        persistent:entry.persistent||'',
        fail:entry.fail==null?null:entry.fail,
        phase:entry.phase||'need',
        source:entry.source||'lab'
      };
      this.chain.push(e);
      if(this.chain.length>this.maxChain)this.chain.shift();
      return e.id;
    },

    // Atalaya de inicio de cadena: necesidad/evento detectado por un sistema.
    begin:function(entityId,need,detectedBy,extra){
      if(!this.enabled)return null;
      return this.record(Object.assign({
        entityId:entityId,need:need,detectedBy:detectedBy,
        phase:'need'
      },extra||{}));
    },

    // Vincula una decisión tomada por un sistema a una cadena previa.
    decide:function(entityId,decision,scheduled,destination,detectedBy,extra){
      if(!this.enabled)return null;
      return this.record(Object.assign({
        entityId:entityId,decision:decision,scheduled:scheduled,
        destination:destination||'',detectedBy:detectedBy||'',
        phase:'decision'
      },extra||{}));
    },

    // Registra la acción ejecutada y su resultado físico/económico/social.
    execute:function(entityId,executed,result,persistent,detectedBy,extra){
      if(!this.enabled)return null;
      return this.record(Object.assign({
        entityId:entityId,executed:executed||'',result:result||'',
        persistent:persistent||'',detectedBy:detectedBy||'',
        phase:'executed'
      },extra||{}));
    },

    // Registra un fallo con motivo.
    fail:function(entityId,need,motivo,detectedBy,extra){
      if(!this.enabled)return null;
      return this.record(Object.assign({
        entityId:entityId,need:need,fail:motivo||'motivo_no_especificado',
        detectedBy:detectedBy||'',phase:'failed'
      },extra||{}));
    },

    // Activa la instrumentación. Costo nulo si no se invoca.
    enable:function(){
      this.enabled=true;
    },

    // Desactiva la instrumentación.
    disable:function(){
      this.enabled=false;
    },

    // Instala ganchos (wrappers) sobre funciones productivas SOLO cuando está activo.
    // Todos los wrappers comprueban `this.enabled` antes de hacer trabajo.
    installHooks:function(ctx){
      if(this.hooksInstalled)return;
      this._ctx=ctx||{};
      var self=this;
      var g=this._ctx;

      function wrap(name,obj,before,after,onError){
        if(!obj||typeof obj[name]!=='function')return;
        var original=obj[name];
        obj[name]=function(){
          var args=arguments,thisObj=this;
          if(!self.enabled)return original.apply(thisObj,args);
          var start=self.now();
          var pre=null;
          try{pre=before?before.apply(thisObj,args):null;}catch(e){}
          var result;
          try{result=original.apply(thisObj,args);}catch(err){
            if(onError)onError.call(thisObj,err,args);
            throw err;
          }
          try{after?after.call(thisObj,result,args,start,pre):null;}catch(e){}
          return result;
        };
      }

      // --- NPC_MIND.decideAndAct (motor de decisión/adquisición) ---
      wrap('decideAndAct',g.NPC_MIND,
        function(npcName,npcObj,opts){
          return{entityId:String(npcObj&&(npcObj.n||npcObj.name||npcName)||'npc'),
            need:(opts&&opts.forceNeed)||'necesidad_no_especificada',
            detectedBy:'NPC_MIND.decideAndAct'};
        },
        function(result,args,start,pre){
          var npc=pre&&pre.entityId;
          var ok=result&&result.ok;
          self.decide(npc,result&&result.action,'decision_decideAndAct',
            result&&result.shopId,'NPC_MIND.decideAndAct',
            {ok:ok,msg:result&&result.msg,cost:result&&result.cost,money:result&&result.money});
          if(!ok){
            self.fail(npc,pre&&pre.need,result&&result.msg||'decision_sin_exito','NPC_MIND.decideAndAct');
          }else{
            self.execute(npc,result&&result.action,result&&result.msg||'accion_ejecutada',
              result&&result.shopId?'stock_reducido_dinero_descontado':'','NPC_MIND.decideAndAct');
          }
        });

      // --- NPC_MIND.tick (bucle de necesidades de NPCs) ---
      wrap('tick',g.NPC_MIND,
        function(dt){return{entityId:'npc_mind',need:'tick_necesidades_npc',detectedBy:'NPC_MIND.tick',dt:dt};},
        function(result,args,start,pre){
          self.decide(pre.entityId,'sincronizar_necesidades','tick_npc_mind','',
            'NPC_MIND.tick',{poolSize:pre&&pre.poolSize});
        });

      // --- NPC_SPATIAL_MOBILITY.plan / queueRouteRequest ---
      wrap('plan',g.NPC_SPATIAL_MOBILITY,
        function(npc,gx,gz,force){
          return{entityId:g.NPC_SPATIAL_MOBILITY?g.NPC_SPATIAL_MOBILITY.actorLabel(npc):'npc',
            need:'plan_ruta',destination:String(gx)+','+String(gz),detectedBy:'NPC_SPATIAL_MOBILITY.plan'};
        },
        function(result,args,start,pre){
          var npc=pre&&pre.entityId;
          var ok=!!(result&&result.ok);
          self.decide(npc,'planificar_ruta','cola_busqueda_WSD',pre&&pre.destination,
            'NPC_SPATIAL_MOBILITY.plan',{ok:ok,mode:result&&result.mode,nodes:result&&result.path&&result.path.length});
          if(!ok){
            self.fail(npc,'plan_ruta','ruta_no_encontrada_o_grafo_cambiado','NPC_SPATIAL_MOBILITY.plan');
          }else{
            self.execute(npc,'ruta_planificada','navegacion_disponible','ruta_en_memoria','NPC_SPATIAL_MOBILITY.plan');
          }
        });

      // --- NPC_SPATIAL_MOBILITY.tick (bucle de movilidad de producción) ---
      wrap('tick',g.NPC_SPATIAL_MOBILITY,
        function(dt){return{entityId:'npc_spatial_mobility',need:'tick_movilidad',detectedBy:'NPC_SPATIAL_MOBILITY.tick',dt:dt};},
        function(result,args,start,pre){
          self.decide(pre.entityId,'replanificar_si_necesario','plan_npc','',
            'NPC_SPATIAL_MOBILITY.tick',{dt:pre&&pre.dt});
        });

      // --- NPC_SPATIAL_MOBILITY.onMutation (reacción a cambios del territorio) ---
      wrap('onMutation',g.NPC_SPATIAL_MOBILITY,
        function(event){return{entityId:'territorio',need:'mutacion_territorial',detectedBy:'NPC_SPATIAL_MOBILITY.onMutation',event:event&&event.type};},
        function(result,args,start,pre){
          self.decide('territorio','replanificar_rutas_afectadas','cancelar_rutas_por_carretera',
            pre&&pre.event&&pre.event.roadId,'NPC_SPATIAL_MOBILITY.onMutation',{type:pre&&pre.event&&pre.event.type});
        });

      // --- INFRA.consumeShopStock (consumo real de stock de comercio) ---
      wrap('consumeShopStock',g.INFRA,
        function(shopId,category,qty){
          return{entityId:shopId,need:'consumo_stock_'+(category||''),detectedBy:'INFRA.consumeShopStock',shopId:shopId,category:category,qty:qty};
        },
        function(result,args,start,pre){
          var ok=!!(result&&result.ok);
          self.decide(pre.entityId,'atender_demanda_stock','descontar_inventario_comercio',
            pre&&pre.category,'INFRA.consumeShopStock',{ok:ok,shopId:pre&&pre.shopId,qty:pre&&pre.qty});
          if(!ok){
            self.fail(pre.entityId,'consumo_stock',result&&result.reason||'stock_agotado','INFRA.consumeShopStock');
          }else{
            self.execute(pre.entityId,'venta_realizada','stock_reducido_dinero_entrante',
              'inventario_comercio_reducido','INFRA.consumeShopStock');
          }
        });

      // --- INFRA.tick / dailyTick (simulación de red eléctrica, agua, internet) ---
      wrap('tick',g.INFRA,
        function(dt){return{entityId:'infra',need:'tick_infraestructura',detectedBy:'INFRA.tick',dt:dt};},
        function(result,args,start,pre){
          self.decide('infra','procesar_red_servicios','actualizar_recursos_y_crisis','',
            'INFRA.tick',{dt:pre&&pre.dt});
        });

      // --- navStep is a global function, not an object method ---
      if(typeof g.navStep==='function'){
        var originalNavStep=g.navStep;
        g.navStep=function(npc,gx,gz,speed,dt){
          if(!self.enabled)return originalNavStep.apply(this,arguments);
          var result=originalNavStep.apply(this,arguments);
          self.execute(String(npc&&(npc.n||npc.name||'actor')||'actor'),
            'paso_navegacion','actor_movido_hacia_waypoint',String(gx)+','+String(gz),
            'navStep',{result:result,speed:speed,dt:dt});
          return result;
        };
      }

      this.hooksInstalled=true;
    },

    // Ejecuta un experimento de forma autónoma: aplica condiciones iniciales,
    // avanza el bucle productivo y observa la cadena causal sin atajos.
    runExperiment:function(id,cfg){
      cfg=cfg||{};
      if(!this.enabled)this.enable();
      var chainStart=this.chain.length;
      var ctx=this._ctx||{};
      var self=this;

      function npcByName(name){
        var pool=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
        for(var i=0;i<pool.length;i++)if(pool[i]&&(pool[i].n||pool[i].name)===name)return pool[i];
        return null;
      }

      // Aplicar condiciones iniciales (setup autónomo, sin llamar a decideAndAct directamente).
      if(typeof cfg.setup==='function'){
        try{cfg.setup.call(ctx,npcByName,ctx);}catch(e){}
      }

      // Avanzar ticks del bucle productivo.
      var ticks=cfg.ticks||20;
      var dt=cfg.dt||1;
      for(var i=0;i<ticks;i++){
        if(typeof ctx.NPC_MIND!=='undefined'&&typeof ctx.NPC_MIND.tick==='function'){
          try{ctx.NPC_MIND.tick(dt);}catch(e){}
        }
        if(typeof ctx.INFRA!=='undefined'&&typeof ctx.INFRA.tick==='function'){
          try{ctx.INFRA.tick(dt);}catch(e){}
        }
        if(typeof ctx.NPC_SPATIAL_MOBILITY!=='undefined'&&typeof ctx.NPC_SPATIAL_MOBILITY.tick==='function'){
          try{ctx.NPC_SPATIAL_MOBILITY.tick(dt);}catch(e){}
        }
        // newDay / ciclo diario (condiciones que disparan eventos de sistema)
        if(i%1440===0&&typeof ctx.newDay==='function'){
          try{ctx.newDay();}catch(e){}
        }
      }

      var captured=this.chain.slice(chainStart);
      var result={
        id:id,name:cfg.name||id,
        chain:captured,
        entries:captured.length,
        entities:[],
        decisions:[],
        executions:[],
        failures:[],
        needs:[],
        classified:cfg.classify||'no_verificable',
        evidence:cfg.evidence||'',
        autonomous:cfg.autonomous!==false
      };
      captured.forEach(function(e){
        if(e.entityId&&result.entities.indexOf(e.entityId)<0)result.entities.push(e.entityId);
        if(e.phase==='decision')result.decisions.push(e);
        if(e.phase==='executed')result.executions.push(e);
        if(e.phase==='failed')result.failures.push(e);
        if(e.phase==='need')result.needs.push(e);
      });

      // Clasificación automática conservadora.
      if(result.failures.length>0&&result.executions.length===0)result.classified='bloqueado';
      else if(result.executions.length>0&&result.failures.length===0)result.classified='completado_autonomamente';
      else if(result.executions.length>0&&result.failures.length>0)result.classified='completado_parcialmente';
      else if(captured.length===0)result.classified='desconectado';
      else result.classified='no_verificable';

      this.results.push(result);
      this.experiments.push(result);
      return result;
    },

    // Exporta el informe completo.
    report:function(){
      return{
        version:this.version,enabled:this.enabled,hooksInstalled:this.hooksInstalled,
        chainLength:this.chain.length,experiments:this.experiments.length,
        results:this.results.slice(),chain:this.chain.slice()
      };
    },

    reset:function(){
      this.chain=[];this.results=[];this.experiments=[];this.seq=0;
    }
  };

  // Expone globalmente para que los tests y el sandbox lo alcacen.
  if(typeof window!=='undefined')window.ISLA_LAB_CONECTIVIDAD=lab;
  if(typeof module!=='undefined'&&module.exports)module.exports=lab;

  return lab;
})();
