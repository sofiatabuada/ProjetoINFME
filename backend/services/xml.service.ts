import { create } from 'xmlbuilder2';

export const gerarXML = (avaliacao: any): string => {
  const doc = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('avaliacao', { xmlns: 'http://infme.isep.ipp.pt/triagem' })
      .ele('id').txt(avaliacao._id?.toString() ?? '').up()
      .ele('data').txt(new Date(avaliacao.createdAt).toISOString()).up()
      .ele('estado').txt(avaliacao.estado ?? '').up()
      .ele('doente')
        .ele('id').txt(avaliacao.doente?._id?.toString() ?? '').up()
        .ele('nome').txt(avaliacao.doente?.nome ?? '').up()
        .ele('idade').txt(String(avaliacao.doente?.idade ?? '')).up()
        .ele('sexo').txt(avaliacao.doente?.sexo ?? '').up()
        .ele('nProcesso').txt(avaliacao.doente?.nProcesso ?? '').up()
      .up()
      .ele('enfermeiro')
        .ele('nome').txt(avaliacao.enfermeiro?.nome ?? '').up()
      .up()
      .ele('bloco')
        .ele('numero').txt(String(avaliacao.bloco?.numero ?? '')).up()
        .ele('cor').txt(avaliacao.bloco?.cor ?? '').up()
      .up()
      .ele('sinaisVitais')
        .ele('temperatura').txt(String(avaliacao.sinaisVitais?.temperatura ?? '')).up()
        .ele('frequenciaCardiaca').txt(String(avaliacao.sinaisVitais?.frequenciaCardiaca ?? '')).up()
        .ele('pressaoSistolica').txt(String(avaliacao.sinaisVitais?.pressaoSistolica ?? '')).up()
        .ele('pressaoDiastolica').txt(String(avaliacao.sinaisVitais?.pressaoDiastolica ?? '')).up()
      .up()
      .ele('sintomas');

  (avaliacao.sintomas ?? []).forEach((s: any) => {
    doc.ele('sintoma')
      .ele('nome').txt(s.nome ?? '').up()
      .ele('gravidade').txt(String(s.gravidade ?? '')).up()
      .ele('categoria').txt(s.categoria ?? '').up()
    .up();
  });

  doc.up()
    .ele('triagem')
      .ele('cor').txt(avaliacao.corTriagem ?? '').up()
      .ele('prioridade').txt(String(avaliacao.prioridade ?? '')).up()
      .ele('explicacao').txt(avaliacao.explicacaoTriagem ?? '').up()
    .up();

  return doc.end({ prettyPrint: true });
};

export const gerarXSD = (): string => `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           targetNamespace="http://infme.isep.ipp.pt/triagem"
           xmlns="http://infme.isep.ipp.pt/triagem"
           elementFormDefault="qualified">
  <xs:element name="avaliacao" type="AvaliacaoType"/>
  <xs:complexType name="AvaliacaoType">
    <xs:sequence>
      <xs:element name="id"           type="xs:string"/>
      <xs:element name="data"         type="xs:string"/>
      <xs:element name="estado"       type="xs:string"/>
      <xs:element name="doente"       type="DoenteType"/>
      <xs:element name="enfermeiro"   type="PessoaType"/>
      <xs:element name="bloco"        type="BlocoType"/>
      <xs:element name="sinaisVitais" type="SinaisVitaisType"/>
      <xs:element name="sintomas"     type="SintomasType"/>
      <xs:element name="triagem"      type="TriagemType"/>
    </xs:sequence>
  </xs:complexType>
  <xs:complexType name="DoenteType">
    <xs:sequence>
      <xs:element name="id"        type="xs:string"/>
      <xs:element name="nome"      type="xs:string"/>
      <xs:element name="idade"     type="xs:string"/>
      <xs:element name="sexo"      type="xs:string"/>
      <xs:element name="nProcesso" type="xs:string" minOccurs="0"/>
    </xs:sequence>
  </xs:complexType>
  <xs:complexType name="PessoaType">
    <xs:sequence><xs:element name="nome" type="xs:string"/></xs:sequence>
  </xs:complexType>
  <xs:complexType name="BlocoType">
    <xs:sequence>
      <xs:element name="numero" type="xs:string"/>
      <xs:element name="cor"    type="xs:string"/>
    </xs:sequence>
  </xs:complexType>
  <xs:complexType name="SinaisVitaisType">
    <xs:sequence>
      <xs:element name="temperatura"        type="xs:string" minOccurs="0"/>
      <xs:element name="frequenciaCardiaca" type="xs:string" minOccurs="0"/>
      <xs:element name="pressaoSistolica"   type="xs:string" minOccurs="0"/>
      <xs:element name="pressaoDiastolica"  type="xs:string" minOccurs="0"/>
    </xs:sequence>
  </xs:complexType>
  <xs:complexType name="SintomasType">
    <xs:sequence>
      <xs:element name="sintoma" minOccurs="0" maxOccurs="unbounded">
        <xs:complexType>
          <xs:sequence>
            <xs:element name="nome"      type="xs:string"/>
            <xs:element name="gravidade" type="xs:string"/>
            <xs:element name="categoria" type="xs:string"/>
          </xs:sequence>
        </xs:complexType>
      </xs:element>
    </xs:sequence>
  </xs:complexType>
  <xs:complexType name="TriagemType">
    <xs:sequence>
      <xs:element name="cor">
        <xs:simpleType>
          <xs:restriction base="xs:string">
            <xs:enumeration value="vermelho"/>
            <xs:enumeration value="laranja"/>
            <xs:enumeration value="amarelo"/>
            <xs:enumeration value="verde"/>
            <xs:enumeration value="azul"/>
          </xs:restriction>
        </xs:simpleType>
      </xs:element>
      <xs:element name="prioridade" type="xs:string"/>
      <xs:element name="explicacao" type="xs:string"/>
    </xs:sequence>
  </xs:complexType>
</xs:schema>`;
