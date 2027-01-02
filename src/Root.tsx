import { Composition, Folder, Still } from "remotion";
import { MiniFund1, MiniFund2, MiniFund3 } from "./miniaturas/MiniFundadores";
import { MiniErr1, MiniErr2, MiniErr3, MiniErr4, MiniErr4v1, MiniErr4v2, MiniErr4v3, MiniErr5, MiniErr5v1, MiniErr6, MiniErr7, MiniErr8, MiniErr9, MiniErr10 } from "./miniaturas/MiniErrores";
import { MiniCiber3, MiniCiber4, MiniCiber5, MiniCiber6, MiniCiber7, MiniCiber8, MiniCiber9, MiniCiber10 } from "./miniaturas/MiniCiber3a10";
import { MarteCorto, TOTAL_ERR1 } from "./shorts/errores/Marte";
import { ExcelCorto, TOTAL_ERR2 } from "./shorts/errores/Excel";
import { AvionCorto, TOTAL_ERR3 } from "./shorts/errores/Avion";
import { KnightCorto, TOTAL_ERR4 } from "./shorts/errores/Knight";
import { EncuestaCorto, TOTAL_ERR5 } from "./shorts/errores/Encuesta";
import { EncuestaCineCorto, TOTAL_ERR5_CINE } from "./shorts/errores/EncuestaCine";
import { HojaDonErnesto, HojaGestos } from "./kit/personajes/HojaDonErnesto";
import { SiguientePalabraCorto, TOTAL_MIT1 } from "./shorts/mitos/SiguientePalabra";
import { MiniMit1, MiniMit2, MiniMit3, MiniMit4, MiniMit5, MiniMit6 } from "./miniaturas/MiniMitos";
import { ConchasCorto, TOTAL_ERN1 } from "./shorts/ernesto/Conchas";
import { MiniErn1, MiniErn2, MiniErn3, MiniErn4, MiniErn5 } from "./miniaturas/MiniErnesto";
import { FresaCorto, TOTAL_MIT2 } from "./shorts/mitos/Fresa";
import { CongeladaCorto, TOTAL_MIT3 } from "./shorts/mitos/Congelada";
import { AbogadoCorto, TOTAL_MIT4 } from "./shorts/mitos/Abogado";
import { KiwisCorto, TOTAL_MIT5 } from "./shorts/mitos/Kiwis";
import { SesgoCorto, TOTAL_MIT6 } from "./shorts/mitos/Sesgo";
import { ConchasV2Corto, TOTAL_ERN1V2 } from "./shorts/ernesto/ConchasV2";
import { InventaCorto, TOTAL_ERN2 } from "./shorts/ernesto/Inventa";
import { HornoCorto, TOTAL_ERN3 } from "./shorts/ernesto/Horno";
import { TelefonoCorto, TOTAL_ERN4 } from "./shorts/ernesto/Telefono";
import { SecretoCorto, TOTAL_ERN5 } from "./shorts/ernesto/Secreto";
import { VasaCorto, TOTAL_ERR10 } from "./shorts/errores/Vasa";
import { PepsiCorto, TOTAL_ERR9 } from "./shorts/errores/Pepsi";
import { CoheteCorto, TOTAL_ERR8 } from "./shorts/errores/Cohete";
import { GenesCorto, TOTAL_ERR7 } from "./shorts/errores/Genes";
import { MisilCorto, TOTAL_ERR6 } from "./shorts/errores/Misil";
import { Cumpleanos } from "./shorts/Cumpleanos";
import { Simpson } from "./shorts/Simpson";
import { Recomendador } from "./shorts/Recomendador";
import { F1 } from "./shorts/F1";
import { ComoFuncionaClaude } from "./shorts/ComoFuncionaClaude";
import { StatsBomb } from "./shorts/StatsBomb";
import { Mates1Mediana, TOTAL_M1 } from "./shorts/serie/Mates1Mediana";
import { Mates2Desviacion, TOTAL_M2 } from "./shorts/serie/Mates2Desviacion";
import { Mates3Normal, TOTAL_M3 } from "./shorts/serie/Mates3Normal";
import { Mates4Bayes, TOTAL_M4 } from "./shorts/serie/Mates4Bayes";
import { Mates5Correlacion, TOTAL_M5 } from "./shorts/serie/Mates5Correlacion";
import { Mates6Regresion, TOTAL_M6 } from "./shorts/serie/Mates6Regresion";
import { Mates7Vectores, TOTAL_M7 } from "./shorts/serie/Mates7Vectores";
import { Mates8Gradiente, TOTAL_M8 } from "./shorts/serie/Mates8Gradiente";
import { Algo1Arreglos, TOTAL_A1 } from "./shorts/algoritmos/Algo1Arreglos";
import { Algo2BigO, TOTAL_A2 } from "./shorts/algoritmos/Algo2BigO";
import { Algo3Binaria, TOTAL_A3 } from "./shorts/algoritmos/Algo3Binaria";
import { Algo4Hash, TOTAL_A4 } from "./shorts/algoritmos/Algo4Hash";
import { Algo5PilasColas, TOTAL_A5 } from "./shorts/algoritmos/Algo5PilasColas";
import {
  Algo6Ordenamiento,
  TOTAL_A6,
} from "./shorts/algoritmos/Algo6Ordenamiento";
import { Algo7Arboles, TOTAL_A7 } from "./shorts/algoritmos/Algo7Arboles";
import { Algo8Grafos, TOTAL_A8 } from "./shorts/algoritmos/Algo8Grafos";
import { Algo9Rutas, TOTAL_A9 } from "./shorts/algoritmos/Algo9Rutas";
import { Algo10Dinamica, TOTAL_A10 } from "./shorts/algoritmos/Algo10Dinamica";
import { Prac1Ciclo, TOTAL_P1 } from "./shorts/practica/Prac1Ciclo";
import { Prac2Pregunta, TOTAL_P2 } from "./shorts/practica/Prac2Pregunta";
import { Prac3Recoleccion, TOTAL_P3 } from "./shorts/practica/Prac3Recoleccion";
import { Prac4Ordenados, TOTAL_P4 } from "./shorts/practica/Prac4Ordenados";
import { Prac5Limpieza, TOTAL_P5 } from "./shorts/practica/Prac5Limpieza";
import { Prac6Atipicos, TOTAL_P6 } from "./shorts/practica/Prac6Atipicos";
import { Prac7Transformar, TOTAL_P7 } from "./shorts/practica/Prac7Transformar";
import { Prac8EDA, TOTAL_P8 } from "./shorts/practica/Prac8EDA";
import { Prac9Analisis, TOTAL_P9 } from "./shorts/practica/Prac9Analisis";
import { Prac10Comunicar, TOTAL_P10 } from "./shorts/practica/Prac10Comunicar";
import { ML0Aprender, TOTAL_ML0 } from "./shorts/ml/ML0Aprender";
import { ML1Entrenar, TOTAL_ML1 } from "./shorts/ml/ML1Entrenar";
import { ML2Sobreajuste, TOTAL_ML2 } from "./shorts/ml/ML2Sobreajuste";
import { ML3Variables, TOTAL_ML3 } from "./shorts/ml/ML3Variables";
import { Sup1Tipos, TOTAL_SUP1 } from "./shorts/sup/Sup1Tipos";
import { Sup2KNN, TOTAL_SUP2 } from "./shorts/sup/Sup2KNN";
import { Sup3Logistica, TOTAL_SUP3 } from "./shorts/sup/Sup3Logistica";
import { Sup4Bosque, TOTAL_SUP4 } from "./shorts/sup/Sup4Bosque";
import { Sup5Metricas, TOTAL_SUP5 } from "./shorts/sup/Sup5Metricas";
import { Sup6Boosting, TOTAL_SUP6 } from "./shorts/sup/Sup6Boosting";
import { Sup7Red, TOTAL_SUP7 } from "./shorts/sup/Sup7Red";
import { Sup8Proyecto, TOTAL_SUP8 } from "./shorts/sup/Sup8Proyecto";
import { Nos1Grupos, TOTAL_NOS1 } from "./shorts/nos/Nos1Grupos";
import { Nos2KMeans, TOTAL_NOS2 } from "./shorts/nos/Nos2KMeans";
import { Nos3Codo, TOTAL_NOS3 } from "./shorts/nos/Nos3Codo";
import { Nos4DBSCAN, TOTAL_NOS4 } from "./shorts/nos/Nos4DBSCAN";
import { Nos5PCA, TOTAL_NOS5 } from "./shorts/nos/Nos5PCA";
import { Nos6Anomalias, TOTAL_NOS6 } from "./shorts/nos/Nos6Anomalias";
import { Nos7Asociacion, TOTAL_NOS7 } from "./shorts/nos/Nos7Asociacion";
import { GranFinal, TOTAL_FINAL } from "./shorts/nos/GranFinal";
import { SimpsonFutbol, TOTAL_SIMFUT } from "./shorts/sueltos/SimpsonFutbol";
import { ParadaF1, TOTAL_PITF1 } from "./shorts/sueltos/ParadaF1";
import { ImagenNumeros, TOTAL_IMG } from "./shorts/sueltos/ImagenNumeros";
import {
  AmarilloNoExiste,
  TOTAL_COLOR,
} from "./shorts/vision/AmarilloNoExiste";
import { BrilloBorra, TOTAL_BRILLO } from "./shorts/vision/BrilloBorra";
import { PantallaVerde, TOTAL_VERDE } from "./shorts/vision/PantallaVerde";
import { Borroso, TOTAL_BORROSO } from "./shorts/vision/Borroso";
import { CarasRestas, TOTAL_CARAS } from "./shorts/vision/CarasRestas";
import { MitadColor, TOTAL_CROMA } from "./shorts/vision/MitadColor";
import { IA224, TOTAL_IA224 } from "./shorts/vision/IA224";
import { Digito64, TOTAL_DIGITOS } from "./shorts/vision/Digito64";
import { PandaGibon, TOTAL_PANDA } from "./shorts/vision/PandaGibon";
import { Federer, TOTAL_FEDERER } from "./shorts/deporte/Federer";
import { PorteroQuieto, TOTAL_PORTERO } from "./shorts/deporte/Portero";
import { LuzSol, TOTAL_LUZSOL } from "./shorts/astro/LuzSol";
import { EstrellasRojas, TOTAL_ROJAS } from "./shorts/astro/EstrellasRojas";
import { Helio, TOTAL_HELIO } from "./shorts/astro/Helio";
import { Prueba3D } from "./kit/three/Prueba3D";
import { PruebaKit } from "./kit/three/PruebaKit";
import { PruebaPiezas } from "./kit/three/PruebaPiezas";
import { Galaxias, TOTAL_GALAXIAS } from "./shorts/astro/Galaxias";
import { Rubin, TOTAL_RUBIN } from "./shorts/astro/Rubin";
import { Kepler90, TOTAL_KEPLER90 } from "./shorts/astro/Kepler90";
import { Hubble, TOTAL_HUBBLE } from "./shorts/astro/Hubble";
import { AgujeroNegro, TOTAL_AGUJERO } from "./shorts/astro/AgujeroNegro";
import { Positivo, TOTAL_POSITIVO } from "./shorts/intuicion/Positivo";
import { MontyHall, TOTAL_MONTY } from "./shorts/intuicion/MontyHall";
import { Ruleta, TOTAL_RULETA } from "./shorts/intuicion/Ruleta";
import { Regano, TOTAL_REGANO } from "./shorts/intuicion/Regano";
import { Amigos, TOTAL_AMIGOS } from "./shorts/intuicion/Amigos";
import { Buey, TOTAL_BUEY } from "./shorts/intuicion/Buey";
import { Citas, TOTAL_CITAS } from "./shorts/intuicion/Citas";
import { Autobus, TOTAL_AUTOBUS } from "./shorts/intuicion/Autobus";
import { Benford, TOTAL_BENFORD } from "./shorts/intuicion/Benford";
import { Mundo, TOTAL_MUNDO } from "./shorts/intuicion/Mundo";
import { Contrasena, TOTAL_CIBER1 } from "./shorts/ciber/Contrasena";
import { Usb, TOTAL_CIBER2 } from "./shorts/ciber/Usb";
import { Candado, TOTAL_CIBER3 } from "./shorts/ciber/Candado";
import { Llamada, TOTAL_CIBER4 } from "./shorts/ciber/Llamada";
import { EnigmaCorto, TOTAL_CIBER5 } from "./shorts/ciber/Enigma";
import { DobleLlave, TOTAL_CIBER6 } from "./shorts/ciber/DobleLlave";
import { TapeteCorto, TOTAL_CIBER7 } from "./shorts/ciber/Tapete";
import { FactorCorto, TOTAL_CIBER8 } from "./shorts/ciber/Factor";
import { GusanoCorto, TOTAL_CIBER9 } from "./shorts/ciber/Gusano";
import { FiltradaCorto, TOTAL_CIBER10 } from "./shorts/ciber/Filtrada";
import { GoogleCorto, TOTAL_FUND1 } from "./shorts/fundadores/Google";
import { FacebookCorto, TOTAL_FUND2 } from "./shorts/fundadores/Facebook";
import { AirbnbCorto, TOTAL_FUND3 } from "./shorts/fundadores/Airbnb";
import { PruebaPersonas } from "./kit/three/PruebaPersonas";
import { NanoPrueba, NanoPruebaCara } from "./encargos/nano/Prueba";
import { Nano, CUADROS_NANO, FPS_NANO } from "./encargos/nano/Nano";
import { PulgarEstrella, TOTAL_PULGAR } from "./shorts/astro/Pulgar";
import { TransitoPlanetas, TOTAL_TRANSITO } from "./shorts/astro/Transito";
import {
  MatrizRecomienda,
  TOTAL_MATRIZ,
} from "./shorts/sueltos/MatrizRecomienda";
import {
  MiniCumpleanos,
  MiniSimpson,
  MiniRecomendador,
  MiniF1,
  MiniClaude,
  MiniStatsBomb,
  MiniMates1,
  MiniMates2,
  MiniMates3,
  MiniMates4,
  MiniMates5,
  MiniMates6,
  MiniMates7,
  MiniMates8,
  MiniAlgo1,
  MiniAlgo2,
  MiniAlgo3,
  MiniAlgo4,
  MiniAlgo5,
  MiniAlgo6,
  MiniAlgo7,
  MiniAlgo8,
  MiniAlgo9,
  MiniAlgo10,
  MiniPrac1,
  MiniPrac2,
  MiniPrac3,
  MiniPrac4,
  MiniPrac5,
  MiniPrac6,
  MiniPrac7,
  MiniPrac8,
  MiniPrac9,
  MiniPrac10,
  MiniML0,
  MiniML1,
  MiniML2,
  MiniML3,
  MiniSup1,
  MiniSup2,
  MiniSup3,
  MiniSup4,
  MiniSup5,
  MiniSup6,
  MiniSup7,
  MiniSup8,
  MiniNos1,
  MiniNos2,
  MiniNos3,
  MiniNos4,
  MiniNos5,
  MiniNos6,
  MiniNos7,
  MiniFinal,
  Mini7SimpsonFutbol,
  Mini8ParadaF1,
  Mini9Matriz,
  Mini10Imagen,
  MiniVision2,
  MiniVision3,
  MiniVision4,
  MiniVision5,
  MiniVision6,
  MiniVision7,
  MiniVision8,
  MiniVision9,
  MiniVision10,
  MiniDeporte1,
  MiniDeporte2,
  MiniAstro1,
  MiniAstro2,
  MiniAstro3,
  MiniAstro4,
  MiniAstro5,
  MiniAstro8,
  MiniAstro6,
  MiniAstro7,
  MiniAstro9,
  MiniAstro10,
  MiniIntuicion1,
  MiniIntuicion2,
  MiniIntuicion3,
  MiniIntuicion4,
  MiniIntuicion5,
  MiniIntuicion6,
  MiniIntuicion7,
  MiniIntuicion8,
  MiniIntuicion9,
  MiniIntuicion10,
  MiniCiber1,
  MiniCiber2,
} from "./miniaturas/Miniaturas";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Shorts">
        <Composition
          id="Short1-Cumpleanos"
          component={Cumpleanos}
          durationInFrames={900}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short2-Simpson"
          component={Simpson}
          durationInFrames={910}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short3-Recomendador"
          component={Recomendador}
          durationInFrames={900}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short4-F1"
          component={F1}
          durationInFrames={935}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short5-ComoFuncionaClaude"
          component={ComoFuncionaClaude}
          durationInFrames={1202}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short6-StatsBomb"
          component={StatsBomb}
          durationInFrames={1137}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Serie-Mates">
        <Composition
          id="Mates1-Mediana"
          component={Mates1Mediana}
          durationInFrames={TOTAL_M1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates2-Desviacion"
          component={Mates2Desviacion}
          durationInFrames={TOTAL_M2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates3-Normal"
          component={Mates3Normal}
          durationInFrames={TOTAL_M3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates4-Bayes"
          component={Mates4Bayes}
          durationInFrames={TOTAL_M4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates5-Correlacion"
          component={Mates5Correlacion}
          durationInFrames={TOTAL_M5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates6-Regresion"
          component={Mates6Regresion}
          durationInFrames={TOTAL_M6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates7-Vectores"
          component={Mates7Vectores}
          durationInFrames={TOTAL_M7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mates8-Gradiente"
          component={Mates8Gradiente}
          durationInFrames={TOTAL_M8}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Serie-Algoritmos">
        <Composition
          id="Algo1-Arreglos"
          component={Algo1Arreglos}
          durationInFrames={TOTAL_A1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo2-BigO"
          component={Algo2BigO}
          durationInFrames={TOTAL_A2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo3-Binaria"
          component={Algo3Binaria}
          durationInFrames={TOTAL_A3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo4-Hash"
          component={Algo4Hash}
          durationInFrames={TOTAL_A4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo5-PilasColas"
          component={Algo5PilasColas}
          durationInFrames={TOTAL_A5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo6-Ordenamiento"
          component={Algo6Ordenamiento}
          durationInFrames={TOTAL_A6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo7-Arboles"
          component={Algo7Arboles}
          durationInFrames={TOTAL_A7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo8-Grafos"
          component={Algo8Grafos}
          durationInFrames={TOTAL_A8}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo9-Rutas"
          component={Algo9Rutas}
          durationInFrames={TOTAL_A9}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Algo10-Dinamica"
          component={Algo10Dinamica}
          durationInFrames={TOTAL_A10}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Serie-Practica">
        <Composition
          id="Prac1-Ciclo"
          component={Prac1Ciclo}
          durationInFrames={TOTAL_P1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac2-Pregunta"
          component={Prac2Pregunta}
          durationInFrames={TOTAL_P2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac3-Recoleccion"
          component={Prac3Recoleccion}
          durationInFrames={TOTAL_P3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac4-Ordenados"
          component={Prac4Ordenados}
          durationInFrames={TOTAL_P4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac5-Limpieza"
          component={Prac5Limpieza}
          durationInFrames={TOTAL_P5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac6-Atipicos"
          component={Prac6Atipicos}
          durationInFrames={TOTAL_P6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac7-Transformar"
          component={Prac7Transformar}
          durationInFrames={TOTAL_P7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac8-EDA"
          component={Prac8EDA}
          durationInFrames={TOTAL_P8}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac9-Analisis"
          component={Prac9Analisis}
          durationInFrames={TOTAL_P9}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Prac10-Comunicar"
          component={Prac10Comunicar}
          durationInFrames={TOTAL_P10}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Serie-ML">
        <Composition
          id="ML0-Aprender"
          component={ML0Aprender}
          durationInFrames={TOTAL_ML0}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="ML1-Entrenar"
          component={ML1Entrenar}
          durationInFrames={TOTAL_ML1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="ML2-Sobreajuste"
          component={ML2Sobreajuste}
          durationInFrames={TOTAL_ML2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="ML3-Variables"
          component={ML3Variables}
          durationInFrames={TOTAL_ML3}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Serie-ML-Supervisado">
        <Composition
          id="SUP1-Tipos"
          component={Sup1Tipos}
          durationInFrames={TOTAL_SUP1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP2-KNN"
          component={Sup2KNN}
          durationInFrames={TOTAL_SUP2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP3-Logistica"
          component={Sup3Logistica}
          durationInFrames={TOTAL_SUP3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP4-Bosque"
          component={Sup4Bosque}
          durationInFrames={TOTAL_SUP4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP5-Metricas"
          component={Sup5Metricas}
          durationInFrames={TOTAL_SUP5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP6-Boosting"
          component={Sup6Boosting}
          durationInFrames={TOTAL_SUP6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP7-Red"
          component={Sup7Red}
          durationInFrames={TOTAL_SUP7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SUP8-Proyecto"
          component={Sup8Proyecto}
          durationInFrames={TOTAL_SUP8}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Serie-ML-NoSupervisado">
        <Composition
          id="NOS1-Grupos"
          component={Nos1Grupos}
          durationInFrames={TOTAL_NOS1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="NOS2-KMeans"
          component={Nos2KMeans}
          durationInFrames={TOTAL_NOS2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="NOS3-Codo"
          component={Nos3Codo}
          durationInFrames={TOTAL_NOS3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="NOS4-DBSCAN"
          component={Nos4DBSCAN}
          durationInFrames={TOTAL_NOS4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="NOS5-PCA"
          component={Nos5PCA}
          durationInFrames={TOTAL_NOS5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="NOS6-Anomalias"
          component={Nos6Anomalias}
          durationInFrames={TOTAL_NOS6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="NOS7-Asociacion"
          component={Nos7Asociacion}
          durationInFrames={TOTAL_NOS7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="ML-GranFinal"
          component={GranFinal}
          durationInFrames={TOTAL_FINAL}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Sueltos-2">
        <Composition
          id="Short7-SimpsonFutbol"
          component={SimpsonFutbol}
          durationInFrames={TOTAL_SIMFUT}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short8-ParadaF1"
          component={ParadaF1}
          durationInFrames={TOTAL_PITF1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short9-Matriz"
          component={MatrizRecomienda}
          durationInFrames={TOTAL_MATRIZ}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Short10-ImagenNumeros"
          component={ImagenNumeros}
          durationInFrames={TOTAL_IMG}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Vision">
        <Composition
          id="Vision2-Amarillo"
          component={AmarilloNoExiste}
          durationInFrames={TOTAL_COLOR}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision3-Brillo"
          component={BrilloBorra}
          durationInFrames={TOTAL_BRILLO}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision4-Verde"
          component={PantallaVerde}
          durationInFrames={TOTAL_VERDE}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision5-Borroso"
          component={Borroso}
          durationInFrames={TOTAL_BORROSO}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision6-Caras"
          component={CarasRestas}
          durationInFrames={TOTAL_CARAS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision7-Color"
          component={MitadColor}
          durationInFrames={TOTAL_CROMA}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision8-IA224"
          component={IA224}
          durationInFrames={TOTAL_IA224}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision9-Digito"
          component={Digito64}
          durationInFrames={TOTAL_DIGITOS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Vision10-Panda"
          component={PandaGibon}
          durationInFrames={TOTAL_PANDA}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Deporte">
        <Composition
          id="Deporte1-Federer"
          component={Federer}
          durationInFrames={TOTAL_FEDERER}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Deporte2-Portero"
          component={PorteroQuieto}
          durationInFrames={TOTAL_PORTERO}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Pruebas3D">
        <Composition
          id="Prueba3D"
          component={Prueba3D}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="PruebaPiezas"
          component={PruebaPiezas}
          durationInFrames={3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="PruebaKit"
          component={PruebaKit}
          durationInFrames={240}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Astro">
        <Composition
          id="Astro1-LuzSol"
          component={LuzSol}
          durationInFrames={TOTAL_LUZSOL}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro2-Rojas"
          component={EstrellasRojas}
          durationInFrames={TOTAL_ROJAS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro3-Helio"
          component={Helio}
          durationInFrames={TOTAL_HELIO}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro4-Pulgar"
          component={PulgarEstrella}
          durationInFrames={TOTAL_PULGAR}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro5-Transito"
          component={TransitoPlanetas}
          durationInFrames={TOTAL_TRANSITO}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro6-Rubin"
          component={Rubin}
          durationInFrames={TOTAL_RUBIN}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro7-Kepler90"
          component={Kepler90}
          durationInFrames={TOTAL_KEPLER90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro8-Galaxias"
          component={Galaxias}
          durationInFrames={TOTAL_GALAXIAS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro9-Hubble"
          component={Hubble}
          durationInFrames={TOTAL_HUBBLE}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Astro10-Agujero"
          component={AgujeroNegro}
          durationInFrames={TOTAL_AGUJERO}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Intuicion">
        <Composition
          id="Intuicion1-Positivo"
          component={Positivo}
          durationInFrames={TOTAL_POSITIVO}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion2-MontyHall"
          component={MontyHall}
          durationInFrames={TOTAL_MONTY}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion3-Ruleta"
          component={Ruleta}
          durationInFrames={TOTAL_RULETA}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion4-Regano"
          component={Regano}
          durationInFrames={TOTAL_REGANO}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion5-Amigos"
          component={Amigos}
          durationInFrames={TOTAL_AMIGOS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion6-Buey"
          component={Buey}
          durationInFrames={TOTAL_BUEY}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion7-Citas"
          component={Citas}
          durationInFrames={TOTAL_CITAS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion8-Autobus"
          component={Autobus}
          durationInFrames={TOTAL_AUTOBUS}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion9-Benford"
          component={Benford}
          durationInFrames={TOTAL_BENFORD}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Intuicion10-Mundo"
          component={Mundo}
          durationInFrames={TOTAL_MUNDO}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Still
        id="PruebaPersonas"
        component={PruebaPersonas}
        width={1080}
        height={1920}
      />
      <Folder name="Encargo-Nano">
        <Composition
          id="Nano-SpaceArmor"
          component={Nano}
          durationInFrames={CUADROS_NANO}
          fps={FPS_NANO}
          width={1080}
          height={1920}
        />
        <Still
          id="Nano-Prueba"
          component={NanoPrueba}
          width={1080}
          height={1920}
        />
        <Still
          id="Nano-PruebaCara"
          component={NanoPruebaCara}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Ciber">
        <Composition
          id="Ciber1-Contrasena"
          component={Contrasena}
          durationInFrames={TOTAL_CIBER1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber2-Usb"
          component={Usb}
          durationInFrames={TOTAL_CIBER2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber3-Candado"
          component={Candado}
          durationInFrames={TOTAL_CIBER3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber4-Llamada"
          component={Llamada}
          durationInFrames={TOTAL_CIBER4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber5-Enigma"
          component={EnigmaCorto}
          durationInFrames={TOTAL_CIBER5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber6-DobleLlave"
          component={DobleLlave}
          durationInFrames={TOTAL_CIBER6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber7-Tapete"
          component={TapeteCorto}
          durationInFrames={TOTAL_CIBER7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber8-Factor"
          component={FactorCorto}
          durationInFrames={TOTAL_CIBER8}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber9-Gusano"
          component={GusanoCorto}
          durationInFrames={TOTAL_CIBER9}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ciber10-Filtrada"
          component={FiltradaCorto}
          durationInFrames={TOTAL_CIBER10}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err1-Marte"
          component={MarteCorto}
          durationInFrames={TOTAL_ERR1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err2-Excel"
          component={ExcelCorto}
          durationInFrames={TOTAL_ERR2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err3-Avion"
          component={AvionCorto}
          durationInFrames={TOTAL_ERR3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err4-Knight"
          component={KnightCorto}
          durationInFrames={TOTAL_ERR4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err5-Encuesta"
          component={EncuestaCineCorto}
          durationInFrames={TOTAL_ERR5_CINE}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err5-Encuesta-v1"
          component={EncuestaCorto}
          durationInFrames={TOTAL_ERR5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err6-Misil"
          component={MisilCorto}
          durationInFrames={TOTAL_ERR6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err7-Genes"
          component={GenesCorto}
          durationInFrames={TOTAL_ERR7}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err8-Cohete"
          component={CoheteCorto}
          durationInFrames={TOTAL_ERR8}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err9-Pepsi"
          component={PepsiCorto}
          durationInFrames={TOTAL_ERR9}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Err10-Vasa"
          component={VasaCorto}
          durationInFrames={TOTAL_ERR10}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mitos1-SiguientePalabra"
          component={SiguientePalabraCorto}
          durationInFrames={TOTAL_MIT1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mitos6-Sesgo"
          component={SesgoCorto}
          durationInFrames={TOTAL_MIT6}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mitos5-Kiwis"
          component={KiwisCorto}
          durationInFrames={TOTAL_MIT5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mitos4-Abogado"
          component={AbogadoCorto}
          durationInFrames={TOTAL_MIT4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mitos3-Congelada"
          component={CongeladaCorto}
          durationInFrames={TOTAL_MIT3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Mitos2-Fresa"
          component={FresaCorto}
          durationInFrames={TOTAL_MIT2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ernesto3-Horno"
          component={HornoCorto}
          durationInFrames={TOTAL_ERN3}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ernesto4-Telefono"
          component={TelefonoCorto}
          durationInFrames={TOTAL_ERN4}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ernesto5-Secreto"
          component={SecretoCorto}
          durationInFrames={TOTAL_ERN5}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ernesto2-Inventa"
          component={InventaCorto}
          durationInFrames={TOTAL_ERN2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ernesto1-ConchasV2"
          component={ConchasV2Corto}
          durationInFrames={TOTAL_ERN1V2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Ernesto1-Conchas"
          component={ConchasCorto}
          durationInFrames={TOTAL_ERN1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Fund1-Google"
          component={GoogleCorto}
          durationInFrames={TOTAL_FUND1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Fund2-Facebook"
          component={FacebookCorto}
          durationInFrames={TOTAL_FUND2}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Fund3-Airbnb"
          component={AirbnbCorto}
          durationInFrames={TOTAL_FUND3}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Miniaturas">
        <Still
          id="Mini1-Cumpleanos"
          component={MiniCumpleanos}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini2-Simpson"
          component={MiniSimpson}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini3-Recomendador"
          component={MiniRecomendador}
          width={1080}
          height={1920}
        />
        <Still id="Mini4-F1" component={MiniF1} width={1080} height={1920} />
        <Still
          id="Mini5-ComoFuncionaClaude"
          component={MiniClaude}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini6-StatsBomb"
          component={MiniStatsBomb}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates1"
          component={MiniMates1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates2"
          component={MiniMates2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates3"
          component={MiniMates3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates4"
          component={MiniMates4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates5"
          component={MiniMates5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates6"
          component={MiniMates6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates7"
          component={MiniMates7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniMates8"
          component={MiniMates8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo1"
          component={MiniAlgo1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo2"
          component={MiniAlgo2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo3"
          component={MiniAlgo3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo4"
          component={MiniAlgo4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo5"
          component={MiniAlgo5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo6"
          component={MiniAlgo6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo7"
          component={MiniAlgo7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo8"
          component={MiniAlgo8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo9"
          component={MiniAlgo9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAlgo10"
          component={MiniAlgo10}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac1"
          component={MiniPrac1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac2"
          component={MiniPrac2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac3"
          component={MiniPrac3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac4"
          component={MiniPrac4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac5"
          component={MiniPrac5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac6"
          component={MiniPrac6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac7"
          component={MiniPrac7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac8"
          component={MiniPrac8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac9"
          component={MiniPrac9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniPrac10"
          component={MiniPrac10}
          width={1080}
          height={1920}
        />
        <Still id="MiniML0" component={MiniML0} width={1080} height={1920} />
        <Still id="MiniML1" component={MiniML1} width={1080} height={1920} />
        <Still id="MiniML2" component={MiniML2} width={1080} height={1920} />
        <Still id="MiniML3" component={MiniML3} width={1080} height={1920} />
        <Still id="MiniSup1" component={MiniSup1} width={1080} height={1920} />
        <Still id="MiniSup2" component={MiniSup2} width={1080} height={1920} />
        <Still id="MiniSup3" component={MiniSup3} width={1080} height={1920} />
        <Still id="MiniSup4" component={MiniSup4} width={1080} height={1920} />
        <Still id="MiniSup5" component={MiniSup5} width={1080} height={1920} />
        <Still id="MiniSup6" component={MiniSup6} width={1080} height={1920} />
        <Still id="MiniSup7" component={MiniSup7} width={1080} height={1920} />
        <Still id="MiniSup8" component={MiniSup8} width={1080} height={1920} />
        <Still id="MiniNos1" component={MiniNos1} width={1080} height={1920} />
        <Still id="MiniNos2" component={MiniNos2} width={1080} height={1920} />
        <Still id="MiniNos3" component={MiniNos3} width={1080} height={1920} />
        <Still id="MiniNos4" component={MiniNos4} width={1080} height={1920} />
        <Still id="MiniNos5" component={MiniNos5} width={1080} height={1920} />
        <Still id="MiniNos6" component={MiniNos6} width={1080} height={1920} />
        <Still id="MiniNos7" component={MiniNos7} width={1080} height={1920} />
        <Still
          id="MiniFinal"
          component={MiniFinal}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini7-SimpsonFutbol"
          component={Mini7SimpsonFutbol}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini8-ParadaF1"
          component={Mini8ParadaF1}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini9-Matriz"
          component={Mini9Matriz}
          width={1080}
          height={1920}
        />
        <Still
          id="Mini10-Imagen"
          component={Mini10Imagen}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision2-Amarillo"
          component={MiniVision2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision3-Brillo"
          component={MiniVision3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision4-Verde"
          component={MiniVision4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision5-Borroso"
          component={MiniVision5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision6-Caras"
          component={MiniVision6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision7-Color"
          component={MiniVision7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision8-IA224"
          component={MiniVision8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision9-Digito"
          component={MiniVision9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniVision10-Panda"
          component={MiniVision10}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniDeporte1-Federer"
          component={MiniDeporte1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniDeporte2-Portero"
          component={MiniDeporte2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro1-LuzSol"
          component={MiniAstro1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro2-Rojas"
          component={MiniAstro2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro3-Helio"
          component={MiniAstro3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro4-Pulgar"
          component={MiniAstro4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro5-Transito"
          component={MiniAstro5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro8-Galaxias"
          component={MiniAstro8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro6-Rubin"
          component={MiniAstro6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro7-Kepler90"
          component={MiniAstro7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro9-Hubble"
          component={MiniAstro9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniAstro10-Agujero"
          component={MiniAstro10}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion1-Positivo"
          component={MiniIntuicion1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion2-MontyHall"
          component={MiniIntuicion2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion3-Ruleta"
          component={MiniIntuicion3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion4-Regano"
          component={MiniIntuicion4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion5-Amigos"
          component={MiniIntuicion5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion6-Buey"
          component={MiniIntuicion6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion7-Citas"
          component={MiniIntuicion7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion8-Autobus"
          component={MiniIntuicion8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion9-Benford"
          component={MiniIntuicion9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniIntuicion10-Mundo"
          component={MiniIntuicion10}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber1-Contrasena"
          component={MiniCiber1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber2-Usb"
          component={MiniCiber2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber3-Candado"
          component={MiniCiber3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber4-Llamada"
          component={MiniCiber4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber5-Enigma"
          component={MiniCiber5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber6-DosPasos"
          component={MiniCiber6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber7-Tapete"
          component={MiniCiber7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber8-Humano"
          component={MiniCiber8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber9-Gusano"
          component={MiniCiber9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniCiber10-Filtrado"
          component={MiniCiber10}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniFund1-Google"
          component={MiniFund1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniFund2-Facebook"
          component={MiniFund2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniFund3-Airbnb"
          component={MiniFund3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr1-Marte"
          component={MiniErr1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr2-Excel"
          component={MiniErr2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr3-Avion"
          component={MiniErr3}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr4-Knight"
          component={MiniErr4}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr5-Encuesta"
          component={MiniErr5}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr5-Encuesta-v1"
          component={MiniErr5v1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr6-Misil"
          component={MiniErr6}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr7-Genes"
          component={MiniErr7}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr8-Cohete"
          component={MiniErr8}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr9-Pepsi"
          component={MiniErr9}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr10-Vasa"
          component={MiniErr10}
          width={1080}
          height={1920}
        />
        <Still id="MiniMit1-SiguientePalabra" component={MiniMit1} width={1080} height={1920} />
        <Still id="MiniMit2-Fresa" component={MiniMit2} width={1080} height={1920} />
        <Still id="MiniMit3-Congelada" component={MiniMit3} width={1080} height={1920} />
        <Still id="MiniMit4-Abogado" component={MiniMit4} width={1080} height={1920} />
        <Still id="MiniMit5-Kiwis" component={MiniMit5} width={1080} height={1920} />
        <Still id="MiniMit6-Sesgo" component={MiniMit6} width={1080} height={1920} />
        <Still id="MiniErn1-Conchas" component={MiniErn1} width={1080} height={1920} />
        <Still id="MiniErn2-Inventa" component={MiniErn2} width={1080} height={1920} />
        <Still id="MiniErn3-Horno" component={MiniErn3} width={1080} height={1920} />
        <Still id="MiniErn4-Telefono" component={MiniErn4} width={1080} height={1920} />
        <Still id="MiniErn5-Secreto" component={MiniErn5} width={1080} height={1920} />
        <Still id="DonErnesto-Gestos" component={HojaGestos} width={1920} height={1100} />
        <Still id="DonErnesto-Hoja" component={HojaDonErnesto} width={1920} height={1080} />
        <Still
          id="MiniErr4-Knight-v1"
          component={MiniErr4v1}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr4-Knight-v2"
          component={MiniErr4v2}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniErr4-Knight-v3"
          component={MiniErr4v3}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
