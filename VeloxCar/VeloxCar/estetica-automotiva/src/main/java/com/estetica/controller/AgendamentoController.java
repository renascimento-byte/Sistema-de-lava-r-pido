package com.estetica.controller;

import com.estetica.model.Agendamento;
import com.estetica.model.Cliente;
import com.estetica.service.AgendamentoService;
import com.estetica.service.ClienteService;
import com.estetica.service.ServicoService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collections;
import java.util.List;

@Controller
@RequestMapping("/agendamento")
public class AgendamentoController {

    private final AgendamentoService agendamentoService;
    private final ClienteService clienteService;
    private final ServicoService servicoService;

    public AgendamentoController(AgendamentoService agendamentoService,
                                  ClienteService clienteService,
                                  ServicoService servicoService) {
        this.agendamentoService = agendamentoService;
        this.clienteService = clienteService;
        this.servicoService = servicoService;
    }

    @GetMapping
    public String listar(@AuthenticationPrincipal UserDetails user, Model model) {
        Cliente cliente = clienteService.buscarPorEmail(user.getUsername()).orElseThrow();
        model.addAttribute("agendamentos", agendamentoService.buscarPorCliente(cliente.getId()));
        return "agendamento/lista";
    }

    @GetMapping("/novo")
    public String novoForm(@AuthenticationPrincipal UserDetails user, Model model) {
        Cliente cliente = clienteService.buscarPorEmail(user.getUsername()).orElseThrow();
        model.addAttribute("agendamento", new Agendamento());
        model.addAttribute("servicos", servicoService.listarAtivos());
        model.addAttribute("placas", cliente.getPlacas());
        model.addAttribute("hoje", LocalDate.now());
        model.addAttribute("horarios", Collections.emptyList());
        return "agendamento/form";
    }

    @GetMapping("/horarios-disponiveis")
    @ResponseBody
    public List<String> horariosDisponiveis(
            @RequestParam String servicoId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return agendamentoService.horariosDisponiveis(data, servicoId);
    }

    @PostMapping("/novo")
    public String salvar(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam String servicoId,
            @RequestParam String placa,
            @RequestParam(required = false) String observacao,
            @RequestParam String data,
            @RequestParam String horario,
            RedirectAttributes ra) {

        Cliente cliente = clienteService.buscarPorEmail(user.getUsername()).orElseThrow();

        try {
            if (servicoId == null || servicoId.isBlank()) throw new RuntimeException("Selecione um serviço.");
            if (placa == null || placa.isBlank())         throw new RuntimeException("Informe a placa do veículo.");
            if (data == null || data.isBlank())           throw new RuntimeException("Selecione a data.");
            if (horario == null || horario.isBlank())     throw new RuntimeException("Selecione um horário.");

            Agendamento ag = new Agendamento();
            ag.setClienteId(cliente.getId());
            ag.setClienteNome(cliente.getNome());
            ag.setServicoId(servicoId);
            ag.setPlaca(placa.toUpperCase().trim());
            ag.setObservacao(observacao);
            ag.setData(LocalDate.parse(data));
            ag.setHorario(LocalTime.parse(horario));

            servicoService.buscarPorId(servicoId)
                    .ifPresent(s -> ag.setServicoNome(s.getNome()));

            agendamentoService.agendar(ag);
            ra.addFlashAttribute("sucesso", "Agendamento realizado com sucesso!");
            return "redirect:/agendamento";

        } catch (RuntimeException e) {
            ra.addFlashAttribute("erro", e.getMessage());
            return "redirect:/agendamento/novo";
        }
    }

    @GetMapping("/{id}/editar")
    public String editarForm(@PathVariable String id,
                              @AuthenticationPrincipal UserDetails user,
                              Model model) {
        Agendamento agendamento = agendamentoService.buscarPorId(id).orElseThrow();
        Cliente cliente = clienteService.buscarPorEmail(user.getUsername()).orElseThrow();
        if (!agendamento.getClienteId().equals(cliente.getId())) return "redirect:/agendamento";

        List<String> horarios = agendamentoService
                .horariosDisponiveisExcluindo(agendamento.getData(), agendamento.getServicoId(), id);
        model.addAttribute("agendamento", agendamento);
        model.addAttribute("servicos", servicoService.listarAtivos());
        model.addAttribute("placas", cliente.getPlacas());
        model.addAttribute("horarios", horarios);
        model.addAttribute("hoje", LocalDate.now());
        return "agendamento/form";
    }

    @PostMapping("/{id}/editar")
    public String editar(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails user,
            @RequestParam String placa,
            @RequestParam(required = false) String observacao,
            @RequestParam String data,
            @RequestParam String horario,
            RedirectAttributes ra) {

        Agendamento existente = agendamentoService.buscarPorId(id).orElseThrow();
        Cliente cliente = clienteService.buscarPorEmail(user.getUsername()).orElseThrow();
        if (!existente.getClienteId().equals(cliente.getId())) return "redirect:/agendamento";

        try {
            existente.setPlaca(placa.toUpperCase().trim());
            existente.setObservacao(observacao);
            existente.setData(LocalDate.parse(data));
            existente.setHorario(LocalTime.parse(horario));
            agendamentoService.atualizar(id, existente);
            ra.addFlashAttribute("sucesso", "Agendamento atualizado.");
        } catch (RuntimeException e) {
            ra.addFlashAttribute("erro", e.getMessage());
        }
        return "redirect:/agendamento";
    }

    @PostMapping("/{id}/cancelar")
    public String cancelar(@PathVariable String id,
                            @AuthenticationPrincipal UserDetails user,
                            RedirectAttributes ra) {
        Agendamento agendamento = agendamentoService.buscarPorId(id).orElseThrow();
        Cliente cliente = clienteService.buscarPorEmail(user.getUsername()).orElseThrow();
        if (!agendamento.getClienteId().equals(cliente.getId())) return "redirect:/agendamento";
        agendamentoService.cancelar(id);
        ra.addFlashAttribute("sucesso", "Agendamento cancelado.");
        return "redirect:/agendamento";
    }
}
