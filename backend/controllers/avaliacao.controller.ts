import { Request, Response } from 'express';
import Avaliacao from '../models/avaliacao.model';
import Sintoma from '../models/sintoma.model';
import Bloco from '../models/bloco.model';
import Doente from '../models/doente.model';
import Utilizador from '../models/utilizador.model';
import { avaliarTriagem } from '../services/triagem.service';
import { gerarXML, gerarXSD } from '../services/xml.service';

// Enriquecer avaliação com dados relacionados
const enriquecerAvaliacao = async (av: any) => {
  const doente     = await Doente.findById(av.doenteId);
  const enfermeiro = await Utilizador.findById(av.enfermeiroId).select('-password');
  const bloco      = av.blocoId ? await Bloco.findById(av.blocoId) : null;
  const sintomas   = await Sintoma.find({ _id: { $in: av.sintomasIds } });
  return { ...av.toObject(), doente, enfermeiro, bloco, sintomas };
};

export const getAvaliacoes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { estado, corTriagem, blocoId } = req.query;
    const filtro: any = {};
    if (estado)     filtro.estado     = estado;
    if (corTriagem) filtro.corTriagem = corTriagem;
    if (blocoId)    filtro.blocoId    = blocoId;

    const avaliacoes = await Avaliacao.find(filtro).sort({ prioridade: 1, createdAt: -1 });
    const resultado  = await Promise.all(avaliacoes.map(enriquecerAvaliacao));
    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getListaEspera = async (req: Request, res: Response): Promise<void> => {
  try {
    const avaliacoes = await Avaliacao.find({ estado: 'em_espera' }).sort({ prioridade: 1, createdAt: 1 });
    const resultado  = await Promise.all(avaliacoes.map(enriquecerAvaliacao));
    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getAvaliacoesPorBloco = async (req: Request, res: Response): Promise<void> => {
  try {
    const { blocoId } = req.params;
    const bloco = await Bloco.findById(blocoId);

    if (!bloco) {
      res.status(404).json({ message: 'Bloco não encontrado' });
      return;
    }

    const estadosAtivos = ['em_espera', 'no_bloco', 'em_exames'];

    // Corrige avaliações cuja cor bate certa mas blocoId está errado/null
    await Avaliacao.updateMany(
      { corTriagem: bloco.cor, blocoId: { $ne: bloco._id.toString() }, estado: { $in: estadosAtivos } },
      { $set: { blocoId: bloco._id.toString() } }
    );

    const avaliacoes = await Avaliacao.find({
      blocoId: bloco._id.toString(),
      estado:  { $in: estadosAtivos },
    }).sort({ prioridade: 1, createdAt: 1 });

    const resultado = await Promise.all(avaliacoes.map(enriquecerAvaliacao));
    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getAvaliacao = async (req: Request, res: Response): Promise<void> => {
  try {
    const avaliacao = await Avaliacao.findById(req.params.id);
    if (!avaliacao) { res.status(404).json({ message: 'Avaliação não encontrada' }); return; }
    res.status(200).json(await enriquecerAvaliacao(avaliacao));
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const postAvaliacao = async (req: Request, res: Response): Promise<void> => {
  try {
    const auth = res.locals.auth;
    const { doenteId, sintomasIds, sinaisVitais, notasTriagem } = req.body;

    if (!doenteId) { res.status(400).json({ message: 'doenteId é obrigatório' }); return; }

    const sintomas = sintomasIds?.length ? await Sintoma.find({ _id: { $in: sintomasIds } }) : [];
    const { cor, explicacao, prioridade } = avaliarTriagem(sintomas as any, sinaisVitais ?? {});

    const bloco = await Bloco.findOne({ cor });
    if (!bloco) console.warn(`[triagem] Bloco com cor "${cor}" não encontrado na BD — blocoId ficará null`);

    const avaliacao = await Avaliacao.create({
      doenteId,
      enfermeiroId:      auth.id,
      blocoId:           bloco?._id?.toString() ?? null,
      sintomasIds:       sintomasIds ?? [],
      sinaisVitais:      sinaisVitais ?? {},
      corTriagem:        cor,
      explicacaoTriagem: explicacao,
      notasTriagem:      notasTriagem ?? '',
      prioridade,
      estado:            'em_espera',
    });

    res.status(201).json(await enriquecerAvaliacao(avaliacao));
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const patchEstadoAvaliacao = async (req: Request, res: Response): Promise<void> => {
  try {
    const { estado } = req.body;
    const avaliacao  = await Avaliacao.findByIdAndUpdate(req.params.id, { estado }, { new: true });
    if (!avaliacao) { res.status(404).json({ message: 'Avaliação não encontrada' }); return; }
    res.status(200).json(await enriquecerAvaliacao(avaliacao));
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getAvaliacaoXML = async (req: Request, res: Response): Promise<void> => {
  try {
    const avaliacao = await Avaliacao.findById(req.params.id);
    if (!avaliacao) { res.status(404).json({ message: 'Avaliação não encontrada' }); return; }
    const enriquecida = await enriquecerAvaliacao(avaliacao);
    const xml = gerarXML(enriquecida);
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename="avaliacao_${avaliacao._id}.xml"`);
    res.send(xml);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getXSD = async (req: Request, res: Response): Promise<void> => {
  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Content-Disposition', 'attachment; filename="triagem.xsd"');
  res.send(gerarXSD());
};
