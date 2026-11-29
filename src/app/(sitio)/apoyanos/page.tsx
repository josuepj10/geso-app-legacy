import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import Verticales from "@/components/apoyanos/cardsVerticales"
import { obtenerConfiguracion } from "@/sanity/lib/configuracion"

export const metadata: Metadata = {
  title: "Apóyanos",
  description:
    "Apoya a la Fundación GESO con una donación, como voluntaria o voluntario, o con una alianza institucional por una sociedad más equitativa.",
  alternates: { canonical: "/apoyanos" },
}

export default async function ApoyoPage() {
  const config = await obtenerConfiguracion()

  return (
    <section className="flex flex-col items-center gap-8">
      <div className="leading-relaxed text-geso-ink text-lg text-center my-3 mx-auto max-w-[1050px]">
        
        <h1 className=" flex justify-center pb-2 text-[32px] md:text-[44px] text-geso-purple font-bold mb-2 ">
          Haz parte del cambio
        </h1>       

        <Reveal>
          <p className="text-geso-ink leading-relaxed text-lg">
            En la Fundación Género y Sociedad (GESO) creemos que la transformación social se construye en colectivo. Cada donación, cada hora de voluntariado y cada
            alianza institucional nos acerca a una sociedad más justa, inclusiva y equitativa.
          </p>
        </Reveal>
      </div>  

      <Verticales
        enlaces={{
          donar: config.enlaceDonar,
          voluntariado: config.enlaceVoluntariado,
          alianzas: config.enlaceAlianzas,
        }}
      />
      
      <div className="leading-relaxed text-geso-ink text-lg text-center my-12 mx-auto max-w-[1050px]">
          
        <h2 className="flex justify-center pb-2 text-[32px] md:text-[44px] text-geso-purple font-bold mb-2 ">
          Tu compromiso transforma vidas
        </h2>
        <Reveal>
          <p>
              Gracias a tu apoyo hemos podido desarrollar iniciativas reconocidas a nivel nacional e internacional, 
            como el programa Gente sin Fronteras o la elaboración de manuales para periodistas con enfoque de derechos humanos.
          </p>
          <p className="mt-3">Ahora, contigo, podemos llegar más lejos.</p>
        </Reveal>
        
      </div>

    </section>
  )
}